// app.js
const express = require("express");
const cors = require("cors");
const app = express();
app.use(cors());
app.use(express.json());
const { executeQuery } = require("./src/db");

// Middleware para manejar errores
function handleError(error, res) {
  console.error(error.message);
  res.status(500).json({ error: "Error interno del servidor" });
}

// Ruta para obtener todos los participantes
app.get("/participants", async (req, res) => {
  try {
    const rows = await executeQuery("SELECT * FROM participants");
    res.json(rows);
  } catch (error) {
    handleError(error, res);
  }
});

// Ruta para obtener todos los organizadores
app.get("/organizers", async (req, res) => {
  try {
    const rows = await executeQuery("SELECT * FROM organizers", []);
    res.json(rows);
  } catch (error) {
    handleError(error, res);
  }
});

app.post("/organizers", async (req, res) => {
  try {
    const { name, phone } = req.body;
    const result = await executeQuery(
      "INSERT INTO paddle.organizers (name, phone) VALUES (?, ?)",
      [name, phone]
    );
    res
      .status(201)
      .json({ message: "Organizer added successfully", id: result.insertId });
  } catch (error) {
    handleError(error, res);
  }
});

// Iniciar el servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en el puerto ${PORT}`);
});
