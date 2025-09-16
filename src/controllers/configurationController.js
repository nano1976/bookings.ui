const path = require("path");
const configurationService = require("../services/configurationService");

async function updateOptions(req, res, next) {
  try {
    const { organizerId } = req.params;
    const options = req.body?.options;
    await configurationService.updateOptions(options, organizerId);

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function updateInformation(req, res, next) {
  try {
    const { organizerId } = req.params;
    const {
      address,
      description,
      existingLogoUrl,
      instagram,
      mapUrl,
      publicEmail,
      publicName,
      publicPhone,
      schedule,
      twitter,
    } = req.body;

    let logoUrl = "";
    if (req.file) {
      logoUrl = `/assets/${req.file.filename}`;
    }

    await configurationService.updateInformation(
      {
        address,
        description,
        instagram,
        logoUrl: existingLogoUrl || logoUrl,
        mapUrl,
        publicEmail,
        publicName,
        publicPhone,
        schedule,
        twitter,
      },
      organizerId
    );

    res.json({ logoUrl });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  updateInformation,
  updateOptions,
};
