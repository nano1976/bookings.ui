/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("organizers_sports", (table) => {
    table.increments("organizersSportsId").primary(); // AUTO_INCREMENT PRIMARY KEY

    table.integer("organizerId").unsigned().notNullable();
    table.integer("sportId").unsigned().notNullable();

    table.integer("courtsAmount").notNullable();
    table.integer("bookingDuration").notNullable();

    table.string("firstTime", 5).notNullable();
    table.string("lastTime", 5).notNullable();

    // Índices (para mejorar performance de FK)
    table.index("organizerId", "organizerFK_idx");
    table.index("sportId", "sportFK_idx");

    // Foreign Keys
    table
      .foreign("organizerId", "fk_organizers_sports_organizers")
      .references("organizerId")
      .inTable("organizers")
      .onDelete("CASCADE")
      .onUpdate("CASCADE");

    table
      .foreign("sportId", "fk_organizers_sports_sports")
      .references("sportId")
      .inTable("sports")
      .onDelete("CASCADE")
      .onUpdate("CASCADE");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("organizers_sports");
};
