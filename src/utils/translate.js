const translations = require("../i18n/es.json");

function t(key) {
  return translations[key] || key;
}

module.exports = { t };
