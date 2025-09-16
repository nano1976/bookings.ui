require("dotenv").config();
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.GMAIL_USER,
    pass: process.env.GMAIL_PASS,
  },
});

/**
 * Envía un correo electrónico
 * @param {string} to - Correo de destino
 * @param {string} subject - Asunto del correo
 * @param {string} html - Contenido HTML
 */
async function sendEmail(to, subject, html) {
  const mailOptions = {
    from: `"Soporte TuApp" <${process.env.GMAIL_USER}>`,
    to: "nanomendez76@gmail.com",
    subject,
    html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log("Correo enviado: " + info.response);
  } catch (error) {
    console.error("Error al enviar correo:", error);
  }
}

module.exports = sendEmail;
