/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = function (knex) {
  return knex.schema.createTable("users", (table) => {
    table.increments("userId").primary(); // AUTO_INCREMENT PK
    table.string("email", 100).notNullable();
    table.string("password", 100).notNullable();
    table.integer("organizerId").unsigned().nullable();
    table.string("userName", 45).nullable();
    table.boolean("isDeleted").notNullable().defaultTo(false);
    table.integer("userTypeId").unsigned().notNullable();
    table.string("reset_password_token", 255).nullable();
    table.bigInteger("reset_password_expires").nullable();
    table.timestamp("createdAt").defaultTo(knex.fn.now());
    table.timestamp("updatedAt").defaultTo(knex.fn.now());
    table.integer("updaterUserId").unsigned().nullable();

    // Indexes
    table.index("organizerId", "organizerId_idx");
    table.index("userTypeId", "fk_users_users_types_idx");

    // Foreign Keys
    table
      .foreign("organizerId")
      .references("organizerId")
      .inTable("organizers");
    table.foreign("userTypeId").references("userTypeId").inTable("users_types");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = function (knex) {
  return knex.schema.dropTableIfExists("users");
};
