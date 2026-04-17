const { prisma } = require("../../../lib/prisma");
const { ROLES } = require("../../constants/roles");
const { CERTIFICATION_STATUS } = require("../../constants/certification-status");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");
const AppError = require("../../utils/app-error");

const managedUserSelect = {
  id: true,
  name: true,
  email: true,
  role: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  vendorProfile: {
    select: {
      id: true,
      farmName: true,
      farmLocation: true,
      certificationStatus: true,
    },
  },
};

const certificationSelect = {
  id: true,
  vendorId: true,
  certifyingAgency: true,
  certificationDate: true,
  status: true,
  reviewedAt: true,
  notes: true,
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
          status: true,
        },
      },
    },
  },
};

const ensureManagedUser = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    select: managedUserSelect,
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  if (![ROLES.VENDOR, ROLES.CUSTOMER].includes(user.role)) {
    throw new AppError("Admin management is only available for vendor and customer accounts", 400, "MANAGED_USER_INVALID_ROLE");
  }

  return user;
};

const ensureVendorProfile = async (vendorId) => {
  const vendor = await prisma.vendorProfile.findUnique({
    where: { id: vendorId },
    include: {
      user: true,
    },
  });

  if (!vendor) {
    throw new AppError("Vendor profile not found", 404, "VENDOR_PROFILE_NOT_FOUND");
  }

  return vendor;
};

const syncVendorCertificationStatus = async (tx, vendorId, status) => {
  await tx.vendorProfile.update({
    where: { id: vendorId },
    data: {
      certificationStatus: status,
    },
  });
};

const listManagedUsers = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {
    role: query.role ? query.role : { in: [ROLES.VENDOR, ROLES.CUSTOMER] },
    ...(query.status ? { status: query.status } : {}),
    ...(query.search
      ? {
          OR: [
            { name: { contains: query.search, mode: "insensitive" } },
            { email: { contains: query.search, mode: "insensitive" } },
            {
              vendorProfile: {
                farmName: { contains: query.search, mode: "insensitive" },
              },
            },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: managedUserSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.user.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getManagedUserById = async (id) => ensureManagedUser(id);

const updateManagedUser = async (id, payload) => {
  const existingUser = await ensureManagedUser(id);

  if (payload.role && payload.role !== existingUser.role) {
    throw new AppError(
      "Changing between vendor and customer roles is not supported automatically. Update status instead or handle data migration first",
      400,
      "ROLE_CHANGE_NOT_SUPPORTED"
    );
  }

  return prisma.user.update({
    where: { id: existingUser.id },
    data: {
      name: payload.name,
      status: payload.status,
      role: payload.role,
    },
    select: managedUserSelect,
  });
};

const listCertifications = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {
    ...(query.vendorId ? { vendorId: query.vendorId } : {}),
    ...(query.status ? { status: query.status } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.sustainabilityCert.findMany({
      where,
      select: certificationSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.sustainabilityCert.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getCertificationById = async (id) => {
  const certification = await prisma.sustainabilityCert.findUnique({
    where: { id },
    select: certificationSelect,
  });

  if (!certification) {
    throw new AppError("Certification not found", 404, "CERTIFICATION_NOT_FOUND");
  }

  return certification;
};

const createCertification = async (vendorId, payload) => {
  await ensureVendorProfile(vendorId);

  return prisma.$transaction(async (tx) => {
    const certification = await tx.sustainabilityCert.create({
      data: {
        vendorId,
        certifyingAgency: payload.certifyingAgency,
        certificationDate: payload.certificationDate,
        status: payload.status,
        reviewedAt:
          payload.status === CERTIFICATION_STATUS.APPROVED ||
          payload.status === CERTIFICATION_STATUS.REJECTED
            ? new Date()
            : null,
        notes: payload.notes,
      },
      select: certificationSelect,
    });

    await syncVendorCertificationStatus(tx, vendorId, payload.status);

    return certification;
  });
};

const updateCertification = async (id, payload) => {
  const existingCertification = await getCertificationById(id);

  return prisma.$transaction(async (tx) => {
    const nextStatus = payload.status || existingCertification.status;

    const certification = await tx.sustainabilityCert.update({
      where: { id: existingCertification.id },
      data: {
        certifyingAgency: payload.certifyingAgency,
        certificationDate: payload.certificationDate,
        status: payload.status,
        reviewedAt:
          payload.status === CERTIFICATION_STATUS.APPROVED ||
          payload.status === CERTIFICATION_STATUS.REJECTED
            ? new Date()
            : payload.status === CERTIFICATION_STATUS.PENDING
              ? null
              : undefined,
        notes: payload.notes,
      },
      select: certificationSelect,
    });

    await syncVendorCertificationStatus(tx, existingCertification.vendorId, nextStatus);

    return certification;
  });
};

module.exports = {
  listManagedUsers,
  getManagedUserById,
  updateManagedUser,
  listCertifications,
  getCertificationById,
  createCertification,
  updateCertification,
};
