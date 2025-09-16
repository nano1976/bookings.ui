/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("bookings", (table) => {
    table.increments("bookingId").primary();

    table.string("time", 5).notNullable();
    table.date("date").notNullable();
    table.integer("courtId").notNullable();

    table.string("name", 45).nullable();
    table.string("phone", 45).nullable();
    table.string("status", 15).nullable();
    table.string("reason", 45).nullable();

    table.integer("organizerId").unsigned().notNullable();
    table.integer("timeId").notNullable();
    table.integer("fixedBookingId").unsigned().nullable();
    table.integer("userId").unsigned().nullable();
    table.integer("sportId").unsigned().notNullable();

    table.boolean("isDeleted").defaultTo(false);

    table.timestamp("createdAt").defaultTo(knex.fn.now());
    table.timestamp("updatedAt").defaultTo(knex.fn.now());

    table.string("verificationCode", 6).nullable();
    table.bigint("expiresAt").nullable();
    table.string("origin", 10).nullable();
    table.tinyint("codeAttempts").defaultTo(0);
    table.boolean("isPublic").defaultTo(false);

    table.integer("dayOfWeek").nullable(); // Se convierte en columna generada luego

    // Índices
    table.index(["userId"], "idx_bookings_userId");
    table.index(
      ["date", "organizerId", "sportId", "isDeleted"],
      "idx_date_organizer_sport_deleted"
    );
    table.index(
      ["courtId", "timeId", "date", "isDeleted"],
      "idx_court_time_date"
    );
    table.index(["dayOfWeek"], "idx_dayOfWeek");
    table.index(["date"], "idx_bookings_date");
    table.index(["fixedBookingId"], "idx_bookings_fixedBookingId");
    table.index(["organizerId"], "idx_bookings_organizerId");
    table.index(["sportId"], "idx_bookings_sportId");
    table.index(["courtId"], "idx_bookings_courtId");
    table.index(["timeId"], "idx_bookings_timeId");

    // ⚠️ Este índice INVISIBLE no se puede crear directamente desde Knex
    // Lo agregamos vía RAW después
  });

  // 🔗 Foreign Keys
  await knex.schema.alterTable("bookings", (table) => {
    table
      .foreign("fixedBookingId", "fk_bookings_fixed_bookings")
      .references("fixedBookingId")
      .inTable("fixed_bookings")
      .onDelete("SET NULL");

    table
      .foreign("organizerId", "fk_bookings_organizers")
      .references("organizerId")
      .inTable("organizers")
      .onDelete("CASCADE");

    table
      .foreign("sportId", "fk_bookings_sports")
      .references("sportId")
      .inTable("sports")
      .onDelete("CASCADE");

    table
      .foreign("userId", "fk_bookings_users")
      .references("userId")
      .inTable("users")
      .onDelete("SET NULL");
  });

  // 🧠 Columna generada para dayOfWeek
  await knex.raw(`
    ALTER TABLE bookings
    MODIFY dayOfWeek TINYINT GENERATED ALWAYS AS (WEEKDAY(date)) STORED
  `);

  // 🧠 Índice INVISIBLE: opcional, útil solo en MySQL 8.0+
  await knex.raw(`
    CREATE INDEX idx_bookings_dayname_date ON bookings (date, courtId, sportId, timeId) INVISIBLE
  `);
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("bookings");
};
