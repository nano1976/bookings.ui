// get config from .env
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const app = express();
const routes = require("./routes");
const handleError = require("./middlewares/errorHandler");

app.use(cors());
app.use(express.json());

app.use("/", routes);

app.use("/assets", express.static(path.join(__dirname, "../assets/images")));

const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Servidor corriendo en el puerto ${port}`);
});

// Middleware to handle errors
app.use(handleError);
