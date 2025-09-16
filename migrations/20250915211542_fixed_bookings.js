/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema
    .createTable("fixed_bookings", (table) => {
      table.increments("fixedBookingId").primary();

      table.string("time", 5).notNullable();
      table.integer("timeId").notNullable();
      table.date("startDate").notNullable();
      table.date("endDate").nullable();
      table.integer("courtId").notNullable();

      table.string("name", 45).notNullable();
      table.string("phone", 45).notNullable();

      table.timestamp("createdAt").notNullable().defaultTo(knex.fn.now());
      table.timestamp("updatedAt").notNullable().defaultTo(knex.fn.now());

      table.integer("organizerId").unsigned().notNullable();
      table.integer("sportId").unsigned().notNullable();
      table.integer("userId").unsigned().notNullable();

      table.boolean("isDeleted").notNullable().defaultTo(false);

      // ⚠️ 'dayOfWeek' as a generated column is not supported by Knex directly.
      // You must create it via raw SQL after table creation.
      // For now, define it as an integer and we'll add the generated logic via raw.
      table.integer("dayOfWeek").nullable(); // to be altered later

      // Indexes
      table.index("organizerId", "fk_organizer_idx");
      table.index("sportId", "fk_sport_idx");
      table.index("userId", "fk_fixed_bookings_users_idx");

      // Foreign keys
      table
        .foreign("organizerId", "fk_fixed_bookings_organizers")
        .references("organizerId")
        .inTable("organizers")
        .onDelete("CASCADE");

      table
        .foreign("sportId", "fk_fixed_bookings_sports")
        .references("sportId")
        .inTable("sports")
        .onDelete("CASCADE");

      table
        .foreign("userId", "fk_fixed_bookings_users")
        .references("userId")
        .inTable("users")
        .onDelete("CASCADE");
    })
    .then(() =>
      // ✅ Add the generated column via raw SQL
      knex.raw(`
      ALTER TABLE fixed_bookings
      MODIFY dayOfWeek TINYINT GENERATED ALWAYS AS (WEEKDAY(startDate)) STORED
    `)
    );
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("fixed_bookings");
};
