const mysql = require("mysql2/promise");
const dbConfig = require("./config");

// Función para obtener una conexión a la base de datos
async function getConnection() {
  try {
    const connection = await mysql.createConnection(dbConfig);
    return connection;
  } catch (error) {
    throw new Error("Error al conectar a la base de datos: " + error.message);
  }
}

// Función para ejecutar consultas
async function executeQuery(query, params) {
  let connection;
  try {
    connection = await getConnection();
    const [results] = await connection.execute(query, params);
    return results;
  } catch (error) {
    throw new Error("Error al ejecutar consulta: " + error.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

module.exports = {
  getConnection,
  executeQuery,
};
