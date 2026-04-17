const { prisma } = require("../../../lib/prisma");
const { ROLES } = require("../../constants/roles");
const AppError = require("../../utils/app-error");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const rentalSpaceSelect = {
  id: true,
  vendorId: true,
  location: true,
  size: true,
  price: true,
  availability: true,
  createdAt: true,
  updatedAt: true,
  vendor: {
    select: {
      id: true,
      farmName: true,
      farmLocation: true,
      certificationStatus: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  },
};

const getVendorProfileIdForUser = (user) => {
  if (!user.vendorProfile) {
    throw new AppError("Vendor profile not found for this user", 403, "VENDOR_PROFILE_REQUIRED");
  }

  return user.vendorProfile.id;
};

const ensureVendorExists = async (vendorId) => {
  const vendorProfile = await prisma.vendorProfile.findUnique({
    where: { id: vendorId },
  });

  if (!vendorProfile) {
    throw new AppError("Vendor profile not found", 404, "VENDOR_PROFILE_NOT_FOUND");
  }

  return vendorProfile;
};

const ensureRentalSpaceAccess = async (rentalSpaceId, user) => {
  const rentalSpace = await prisma.rentalSpace.findUnique({
    where: { id: rentalSpaceId },
    select: rentalSpaceSelect,
  });

  if (!rentalSpace) {
    throw new AppError("Rental space not found", 404, "RENTAL_SPACE_NOT_FOUND");
  }

  if (
    user.role === ROLES.VENDOR &&
    rentalSpace.vendorId !== getVendorProfileIdForUser(user)
  ) {
    throw new AppError(
      "You can only manage your own rental spaces",
      403,
      "RENTAL_SPACE_FORBIDDEN"
    );
  }

  return rentalSpace;
};

const buildPriceFilter = (query) => {
  if (query.minPrice === undefined && query.maxPrice === undefined) {
    return undefined;
  }

  return {
    ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
    ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
  };
};

const buildSearchFilters = (query) =>
  query.location
    ? {
        OR: [
          {
            location: {
              contains: query.location,
              mode: "insensitive",
            },
          },
          {
            vendor: {
              farmLocation: {
                contains: query.location,
                mode: "insensitive",
              },
            },
          },
        ],
      }
    : {};

const listRentalSpaces = async (user, query) => {
  const { page, limit, skip } = parsePagination(query);
  const priceFilter = buildPriceFilter(query);
  const where = {
    ...(user.role === ROLES.ADMIN
      ? {}
      : {
          vendorId: getVendorProfileIdForUser(user),
        }),
    ...buildSearchFilters(query),
    ...(query.availability !== undefined
      ? {
          availability: query.availability,
        }
      : {}),
    ...(priceFilter
      ? {
          price: priceFilter,
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.rentalSpace.findMany({
      where,
      select: rentalSpaceSelect,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.rentalSpace.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({
      page,
      limit,
      total,
    }),
  };
};

const searchAvailableRentalSpaces = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const priceFilter = buildPriceFilter(query);
  const where = {
    availability: true,
    ...buildSearchFilters(query),
    ...(priceFilter
      ? {
          price: priceFilter,
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.rentalSpace.findMany({
      where,
      select: rentalSpaceSelect,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.rentalSpace.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({
      page,
      limit,
      total,
    }),
  };
};

const getRentalSpaceById = async (id, user) => ensureRentalSpaceAccess(id, user);

const getPublicRentalSpaceById = async (id) => {
  const rentalSpace = await prisma.rentalSpace.findUnique({
    where: { id },
    select: rentalSpaceSelect,
  });

  if (!rentalSpace) {
    throw new AppError("Rental space not found", 404, "RENTAL_SPACE_NOT_FOUND");
  }

  return rentalSpace;
};

const createRentalSpace = async (payload, user) => {
  const vendorId =
    user.role === ROLES.ADMIN
      ? payload.vendorId
      : getVendorProfileIdForUser(user);

  if (user.role === ROLES.ADMIN && !vendorId) {
    throw new AppError("vendorId is required for admin-created rental spaces", 400, "VALIDATION_ERROR");
  }

  await ensureVendorExists(vendorId);

  return prisma.rentalSpace.create({
    data: {
      vendorId,
      location: payload.location,
      size: payload.size,
      price: payload.price,
      availability: payload.availability,
    },
    select: rentalSpaceSelect,
  });
};

const updateRentalSpace = async (id, payload, user) => {
  const existingRentalSpace = await ensureRentalSpaceAccess(id, user);

  let nextVendorId = existingRentalSpace.vendorId;

  if (payload.vendorId !== undefined) {
    if (user.role !== ROLES.ADMIN) {
      throw new AppError("Only admin can reassign vendorId", 403, "RENTAL_SPACE_FORBIDDEN");
    }

    await ensureVendorExists(payload.vendorId);
    nextVendorId = payload.vendorId;
  }

  return prisma.rentalSpace.update({
    where: { id },
    data: {
      vendorId: nextVendorId,
      location: payload.location,
      size: payload.size,
      price: payload.price,
      availability: payload.availability,
    },
    select: rentalSpaceSelect,
  });
};

const deleteRentalSpace = async (id, user) => {
  await ensureRentalSpaceAccess(id, user);

  await prisma.rentalSpace.delete({
    where: { id },
  });

  return null;
};

module.exports = {
  listRentalSpaces,
  searchAvailableRentalSpaces,
  getRentalSpaceById,
  getPublicRentalSpaceById,
  createRentalSpace,
  updateRentalSpace,
  deleteRentalSpace,
};
