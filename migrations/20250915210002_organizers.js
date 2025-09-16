/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("organizers", (table) => {
    table.increments("organizerId").primary(); // AUTO_INCREMENT PK
    table.string("businessName", 45).notNullable();
    table.string("phone", 45).notNullable();
    table.string("ownerName", 45).notNullable();
    table.string("email", 45).nullable();
    table.integer("userId").unsigned().nullable();
    table.boolean("isDeleted").defaultTo(false);
    table.string("logoUrl", 512).nullable();
    table.string("description", 500).nullable();
    table.string("schedule", 200).nullable();
    table.string("address", 100).nullable();
    table.string("publicName", 45).notNullable();
    table.string("publicEmail", 45).nullable();
    table.string("publicPhone", 45).nullable();
    table.string("instagram", 45).nullable();
    table.string("twitter", 45).nullable();
    table.string("mapUrl", 512).nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("organizers");
};
