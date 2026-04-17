const { prisma } = require("../../../lib/prisma");
const { ROLES } = require("../../constants/roles");
const { BOOKING_STATUS } = require("../../constants/booking-status");
const AppError = require("../../utils/app-error");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const plantTrackingLogSelect = {
  id: true,
  plantId: true,
  growthStage: true,
  healthStatus: true,
  heightCm: true,
  logDate: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
};

const plantSelect = {
  id: true,
  userId: true,
  rentalBookingId: true,
  name: true,
  species: true,
  growthStage: true,
  healthStatus: true,
  plantedAt: true,
  expectedHarvestDate: true,
  actualHarvestDate: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
  rentalBooking: {
    select: {
      id: true,
      status: true,
      startDate: true,
      endDate: true,
      rentalSpace: {
        select: {
          id: true,
          location: true,
          size: true,
        },
      },
    },
  },
  trackingLogs: {
    select: plantTrackingLogSelect,
    orderBy: {
      logDate: "desc",
    },
  },
};

const ensureCustomer = (user) => {
  if (user.role !== ROLES.CUSTOMER) {
    throw new AppError(
      "Only customers can track plants in rental spaces",
      403,
      "PLANT_TRACKING_FORBIDDEN"
    );
  }
};

const ensureOwnedBooking = async (rentalBookingId, user) => {
  ensureCustomer(user);

  const booking = await prisma.rentalBooking.findUnique({
    where: { id: rentalBookingId },
    select: {
      id: true,
      userId: true,
      status: true,
      rentalSpaceId: true,
      startDate: true,
      endDate: true,
    },
  });

  if (!booking) {
    throw new AppError("Rental booking not found", 404, "RENTAL_BOOKING_NOT_FOUND");
  }

  if (booking.userId !== user.id) {
    throw new AppError(
      "You can only track plants in your own rental space booking",
      403,
      "PLANT_TRACKING_FORBIDDEN"
    );
  }

  if (booking.status === BOOKING_STATUS.CANCELLED) {
    throw new AppError(
      "Cancelled rental bookings cannot be used for plant tracking",
      400,
      "RENTAL_BOOKING_INACTIVE"
    );
  }

  return booking;
};

const ensureOwnedPlant = async (id, user) => {
  ensureCustomer(user);

  const plant = await prisma.plant.findUnique({
    where: { id },
    select: plantSelect,
  });

  if (!plant) {
    throw new AppError("Plant not found", 404, "PLANT_NOT_FOUND");
  }

  if (plant.userId !== user.id) {
    throw new AppError(
      "You can only manage your own plants",
      403,
      "PLANT_TRACKING_FORBIDDEN"
    );
  }

  return plant;
};

const listPlants = async (user, query) => {
  ensureCustomer(user);

  const { page, limit, skip } = parsePagination(query);
  const where = {
    userId: user.id,
    ...(query.rentalBookingId ? { rentalBookingId: query.rentalBookingId } : {}),
    ...(query.healthStatus ? { healthStatus: query.healthStatus } : {}),
    ...(query.growthStage ? { growthStage: query.growthStage } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { species: { contains: query.search, mode: "insensitive" } },
            { notes: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.plant.findMany({
      where,
      select: plantSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.plant.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getPlantById = async (id, user) => ensureOwnedPlant(id, user);

const createPlant = async (payload, user) => {
  await ensureOwnedBooking(payload.rentalBookingId, user);

  return prisma.plant.create({
    data: {
      userId: user.id,
      rentalBookingId: payload.rentalBookingId,
      name: payload.name,
      species: payload.species,
      growthStage: payload.growthStage,
      healthStatus: payload.healthStatus,
      plantedAt: payload.plantedAt,
      expectedHarvestDate: payload.expectedHarvestDate,
      actualHarvestDate: payload.actualHarvestDate,
      notes: payload.notes,
    },
    select: plantSelect,
  });
};

const updatePlant = async (id, payload, user) => {
  const existingPlant = await ensureOwnedPlant(id, user);

  if (payload.rentalBookingId !== undefined) {
    await ensureOwnedBooking(payload.rentalBookingId, user);
  }

  return prisma.plant.update({
    where: { id: existingPlant.id },
    data: {
      rentalBookingId: payload.rentalBookingId,
      name: payload.name,
      species: payload.species,
      growthStage: payload.growthStage,
      healthStatus: payload.healthStatus,
      plantedAt: payload.plantedAt,
      expectedHarvestDate: payload.expectedHarvestDate,
      actualHarvestDate: payload.actualHarvestDate,
      notes: payload.notes,
    },
    select: plantSelect,
  });
};

const deletePlant = async (id, user) => {
  const existingPlant = await ensureOwnedPlant(id, user);

  await prisma.plant.delete({
    where: { id: existingPlant.id },
  });

  return null;
};

const listTrackingLogs = async (plantId, user) => {
  const plant = await ensureOwnedPlant(plantId, user);
  return plant.trackingLogs;
};

const createTrackingLog = async (plantId, payload, user) => {
  const plant = await ensureOwnedPlant(plantId, user);

  const [trackingLog] = await prisma.$transaction([
    prisma.plantTrackingLog.create({
      data: {
        plantId: plant.id,
        growthStage: payload.growthStage,
        healthStatus: payload.healthStatus,
        heightCm: payload.heightCm,
        logDate: payload.logDate,
        notes: payload.notes,
      },
      select: plantTrackingLogSelect,
    }),
    prisma.plant.update({
      where: { id: plant.id },
      data: {
        growthStage: payload.growthStage,
        healthStatus: payload.healthStatus,
        actualHarvestDate:
          payload.growthStage === "HARVESTED" ? payload.logDate : undefined,
      },
    }),
  ]);

  return trackingLog;
};

module.exports = {
  listPlants,
  getPlantById,
  createPlant,
  updatePlant,
  deletePlant,
  listTrackingLogs,
  createTrackingLog,
};
