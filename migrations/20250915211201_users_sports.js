/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("users_sports", (table) => {
    table.increments("usersSportsId").primary(); // AUTO_INCREMENT PRIMARY KEY

    table.integer("userId").unsigned().notNullable();
    table.integer("sportId").unsigned().notNullable();
    table.boolean("isDeleted").notNullable().defaultTo(false);
    table.timestamp("timestamp").defaultTo(knex.fn.now());
    table.integer("updaterUserId").unsigned().nullable();

    // Índices (opcionales si no se usan en foreign keys directamente)
    table.index("userId", "fk_user_sport_users_idx");
    table.index("sportId", "fe_user_sport_sport_idx");
    table.index("updaterUserId", "fk_updater_user_sport_users_idx");

    // Foreign Keys
    table
      .foreign("userId", "fk_user_sport_users")
      .references("userId")
      .inTable("users")
      .onDelete("RESTRICT")
      .onUpdate("CASCADE");

    table
      .foreign("sportId", "fk_user_sport_sport")
      .references("sportId")
      .inTable("sports")
      .onDelete("RESTRICT")
      .onUpdate("CASCADE");

    table
      .foreign("updaterUserId", "fk_updater_user_sport_users")
      .references("userId")
      .inTable("users")
      .onDelete("SET NULL")
      .onUpdate("CASCADE");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("users_sports");
};
