/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("booking_generation_log", (table) => {
    table.date("date").notNullable();
    table.timestamp("lastGenerated").notNullable();

    table.integer("organizerId").unsigned().notNullable();
    table.integer("sportId").unsigned().notNullable();

    // Primary Key compuesta
    table.primary(["date", "sportId", "organizerId"]);

    // Índices
    table.index(["organizerId"], "fk_organizer_idx");
    table.index(["sportId"], "fk_sport_idx");

    // Foreign Keys
    table
      .foreign("organizerId", "fk_booking_generation_log_organizer")
      .references("organizerId")
      .inTable("organizers")
      .onDelete("CASCADE");

    table
      .foreign("sportId", "fk_booking_generation_log_sport")
      .references("sportId")
      .inTable("sports")
      .onDelete("CASCADE");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("booking_generation_log");
};
