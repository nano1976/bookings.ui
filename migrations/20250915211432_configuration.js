/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("configuration", (table) => {
    table.increments("configurationId").primary();

    table
      .string("availabilityMessage", 45)
      .notNullable()
      .defaultTo("No disponible");

    table.string("deleteMessage", 45).defaultTo("Eliminado");

    table.boolean("isMandatoryAvailabilityMessage").defaultTo(true);

    table.boolean("isMandatoryDeleteMessage").defaultTo(true);

    table.integer("organizerId").unsigned().nullable();

    table.boolean("isVerificationEnabled").defaultTo(true);

    table.integer("attemptsAllowed").defaultTo(3);

    // Index
    table.index("organizerId", "fk_configuration_organizer_idx");

    // Foreign key
    table
      .foreign("organizerId", "fk_configuration_organizer")
      .references("organizerId")
      .inTable("organizers")
      .onDelete("SET NULL")
      .onUpdate("CASCADE");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("configuration");
};
