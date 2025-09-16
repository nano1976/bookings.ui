/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("unavailable_times", (table) => {
    table.increments("unavailableTimeId").primary();

    table.integer("courtId").unsigned().notNullable();
    table.date("date").notNullable();
    table.integer("timeId").unsigned().notNullable();

    table.string("reason", 255).nullable();

    table.integer("userId").unsigned().notNullable();

    table.timestamp("createdAt").defaultTo(knex.fn.now());
    table.timestamp("updatedAt").defaultTo(knex.fn.now());

    table.boolean("isDeleted").defaultTo(false);

    table.integer("organizerId").unsigned().notNullable();
    table.integer("sportId").unsigned().notNullable();

    // Índices
    table.index(["organizerId"], "organizerId_idx");
    table.index(["sportId"], "unavailable_sport_idx");

    // Foreign Keys
    table
      .foreign("organizerId", "unavailable_organizer")
      .references("organizerId")
      .inTable("organizers")
      .onDelete("CASCADE");

    table
      .foreign("sportId", "unavailable_sport")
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
  await knex.schema.dropTableIfExists("unavailable_times");
};
