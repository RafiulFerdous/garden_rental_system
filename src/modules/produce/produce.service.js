const { prisma } = require("../../../lib/prisma");
const { ROLES } = require("../../constants/roles");
const AppError = require("../../utils/app-error");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const produceSelect = {
  id: true,
  vendorId: true,
  name: true,
  description: true,
  price: true,
  category: true,
  certificationStatus: true,
  availableQuantity: true,
  createdAt: true,
  updatedAt: true,
  vendor: {
    select: {
      id: true,
      farmName: true,
      farmLocation: true,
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

const harvestSelect = {
  id: true,
  produceId: true,
  vendorId: true,
  quantity: true,
  harvestDate: true,
  notes: true,
  createdAt: true,
  updatedAt: true,
};

const getVendorProfileId = (user) => {
  if (!user.vendorProfile) {
    throw new AppError("Vendor profile not found for this user", 403, "VENDOR_PROFILE_REQUIRED");
  }

  return user.vendorProfile.id;
};

const ensureVendorExists = async (vendorId) => {
  const vendor = await prisma.vendorProfile.findUnique({ where: { id: vendorId } });

  if (!vendor) {
    throw new AppError("Vendor profile not found", 404, "VENDOR_PROFILE_NOT_FOUND");
  }

  return vendor;
};

const ensureProduceAccess = async (id, user) => {
  const produce = await prisma.produce.findUnique({
    where: { id },
    select: produceSelect,
  });

  if (!produce) {
    throw new AppError("Produce not found", 404, "PRODUCE_NOT_FOUND");
  }

  if (user.role === ROLES.VENDOR && produce.vendorId !== getVendorProfileId(user)) {
    throw new AppError("You can only manage your own produce", 403, "PRODUCE_FORBIDDEN");
  }

  return produce;
};

const buildWhere = (query, user, publicOnly = false) => {
  const price = {
    ...(query.minPrice !== undefined ? { gte: query.minPrice } : {}),
    ...(query.maxPrice !== undefined ? { lte: query.maxPrice } : {}),
  };

  return {
    ...(user
      ? user.role === ROLES.ADMIN
        ? {}
        : { vendorId: getVendorProfileId(user) }
      : {}),
    ...(publicOnly ? { availableQuantity: { gt: 0 } } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
            { vendor: { farmLocation: { contains: query.search, mode: "insensitive" } } },
          ],
        }
      : {}),
    ...(query.category
      ? {
          category: {
            equals: query.category,
            mode: "insensitive",
          },
        }
      : {}),
    ...(Object.keys(price).length ? { price } : {}),
  };
};

const listProduce = async (user, query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = buildWhere(query, user);

  const [items, total] = await Promise.all([
    prisma.produce.findMany({
      where,
      select: produceSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.produce.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const searchPublicProduce = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = buildWhere(query, null, true);

  const [items, total] = await Promise.all([
    prisma.produce.findMany({
      where,
      select: produceSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.produce.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getProduceById = async (id, user) => ensureProduceAccess(id, user);

const getPublicProduceById = async (id) => {
  const produce = await prisma.produce.findUnique({
    where: { id },
    select: produceSelect,
  });

  if (!produce) {
    throw new AppError("Produce not found", 404, "PRODUCE_NOT_FOUND");
  }

  return produce;
};

const createProduce = async (payload, user) => {
  const vendorId = user.role === ROLES.ADMIN ? payload.vendorId : getVendorProfileId(user);

  if (user.role === ROLES.ADMIN && !vendorId) {
    throw new AppError("vendorId is required for admin-created produce", 400, "VALIDATION_ERROR");
  }

  await ensureVendorExists(vendorId);

  return prisma.produce.create({
    data: {
      vendorId,
      name: payload.name,
      description: payload.description,
      price: payload.price,
      category: payload.category,
      certificationStatus: payload.certificationStatus,
      availableQuantity: payload.availableQuantity,
    },
    select: produceSelect,
  });
};

const updateProduce = async (id, payload, user) => {
  const existingProduce = await ensureProduceAccess(id, user);
  let nextVendorId = existingProduce.vendorId;

  if (payload.vendorId !== undefined) {
    if (user.role !== ROLES.ADMIN) {
      throw new AppError("Only admin can reassign vendorId", 403, "PRODUCE_FORBIDDEN");
    }

    await ensureVendorExists(payload.vendorId);
    nextVendorId = payload.vendorId;
  }

  return prisma.produce.update({
    where: { id },
    data: {
      vendorId: nextVendorId,
      name: payload.name,
      description: payload.description,
      price: payload.price,
      category: payload.category,
      certificationStatus: payload.certificationStatus,
      availableQuantity: payload.availableQuantity,
    },
    select: produceSelect,
  });
};

const deleteProduce = async (id, user) => {
  await ensureProduceAccess(id, user);
  await prisma.produce.delete({ where: { id } });
  return null;
};

const listHarvests = async (produceId, user) => {
  await ensureProduceAccess(produceId, user);

  return prisma.harvest.findMany({
    where: { produceId },
    select: harvestSelect,
    orderBy: { harvestDate: "desc" },
  });
};

const createHarvest = async (produceId, payload, user) => {
  const produce = await ensureProduceAccess(produceId, user);
  const vendorId = produce.vendorId;

  const [harvest] = await prisma.$transaction([
    prisma.harvest.create({
      data: {
        produceId,
        vendorId,
        quantity: payload.quantity,
        harvestDate: payload.harvestDate,
        notes: payload.notes,
      },
      select: harvestSelect,
    }),
    prisma.produce.update({
      where: { id: produceId },
      data: {
        availableQuantity: {
          increment: payload.quantity,
        },
      },
    }),
  ]);

  return harvest;
};

module.exports = {
  listProduce,
  searchPublicProduce,
  getProduceById,
  getPublicProduceById,
  createProduce,
  updateProduce,
  deleteProduce,
  listHarvests,
  createHarvest,
};
