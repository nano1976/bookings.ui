/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("sports", (table) => {
    table.increments("sportId").primary(); // AUTO_INCREMENT PRIMARY KEY
    table.string("name", 20).notNullable();
    table.string("courtLabel", 20).nullable();
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("sports");
};
