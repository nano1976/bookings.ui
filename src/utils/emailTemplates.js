const { t } = require("./translate");

function buildResetEmailContent(resetUrl) {
  return `
    <h2>${t("passwordReset.title")}</h2>
    <p>${t("passwordReset.instruction")}</p>
    <a href="${resetUrl}">${resetUrl}</a>
    <p>${t("passwordReset.expireNotice")}</p>
  `;
}

module.exports = { buildResetEmailContent };
