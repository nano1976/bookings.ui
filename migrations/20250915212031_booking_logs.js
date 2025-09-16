/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.up = async function (knex) {
  await knex.schema.createTable("booking_logs", (table) => {
    table.increments("bookingLogId").primary();
    table.integer("bookingId").unsigned().notNullable();

    table.string("previousStatus", 20).notNullable();
    table.integer("userId").unsigned().nullable();

    table.timestamp("timestamp").defaultTo(knex.fn.now());

    table.text("detail").nullable();
    table.string("status", 20).notNullable();

    table.index(["bookingId"], "fk_booking_logs_bookings");

    table
      .foreign("bookingId", "fk_booking_logs_bookings")
      .references("bookingId")
      .inTable("bookings")
      .onDelete("CASCADE");
  });
};

/**
 * @param { import("knex").Knex } knex
 * @returns { Promise<void> }
 */
exports.down = async function (knex) {
  await knex.schema.dropTableIfExists("booking_logs");
};
