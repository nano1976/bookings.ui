const organizerService = require("../services/organizerService");
const handleError = require("../middlewares/errorHandler");

async function getOrganizers(req, res) {
  try {
    const { filter, pagination, sorter } = req.body;

    const organizers = await organizerService.getOrganizers({
      filter,
      pagination,
      sorter,
    });
    res.json(organizers);
  } catch (error) {
    handleError(error, res);
  }
}

async function addOrganizer(req, res, next) {
  try {
    const { businessName, ownerName, phone, email, userName, userEmail } =
      req.body;

    await organizerService.addOrganizer({
      businessName,
      ownerName,
      phone,
      email,
      userName,
      userEmail,
    });

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function updateOrganizer(req, res, next) {
  try {
    const { organizerId } = req.params;
    const {
      businessName,
      ownerName,
      phone,
      email,
      userName,
      userEmail,
      userId,
    } = req.body;

    await organizerService.updateOrganizer(
      { businessName, ownerName, phone, email, userName, userEmail, userId },
      organizerId
    );

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function deleteOrganizer(req, res, next) {
  try {
    const { organizerId } = req.params;

    await organizerService.deleteOrganizer(organizerId);

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function addOrganizerSport(req, res, next) {
  try {
    const { organizerId } = req.params;
    const { sport = {} } = req.body;

    const organizersSportsId = await organizerService.addOrganizerSport(
      sport,
      organizerId
    );

    res.json({ organizersSportsId });
  } catch (error) {
    next(error);
  }
}

async function updateOrganizerSport(req, res, next) {
  try {
    const { organizersSportsId } = req.params;
    const { sport = {} } = req.body;

    await organizerService.updateOrganizerSport(sport, organizersSportsId);

    res.json({});
  } catch (error) {
    next(error);
  }
}

async function getOrganizerByName(req, res, next) {
  try {
    const { organizerName } = req.params;

    const result = await organizerService.getOrganizerByName(organizerName);

    const {
      address,
      description,
      instagram,
      isVerificationEnabled,
      logoUrl,
      mapUrl,
      organizerId,
      publicEmail,
      publicName,
      publicPhone,
      schedule,
      twitter,
    } = result;

    const information = {
      address,
      description,
      instagram,
      logoUrl,
      mapUrl,
      publicEmail,
      publicName,
      publicPhone,
      schedule,
      twitter,
    };

    const sports = result.sports.map((s) => ({
      courtLabel: s.courtLabel,
      name: s.name,
      sportId: s.sportId,
    }));

    const config = {
      isVerificationEnabled,
    };

    res.json({ config, information, organizerId, sports });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  addOrganizer,
  addOrganizerSport,
  deleteOrganizer,
  getOrganizerByName,
  getOrganizers,
  updateOrganizer,
  updateOrganizerSport,
};
