const { prisma } = require("../../../lib/prisma");
const { BOOKING_STATUS } = require("../../constants/booking-status");
const { ROLES } = require("../../constants/roles");
const AppError = require("../../utils/app-error");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const bookingSelect = {
  id: true,
  userId: true,
  rentalSpaceId: true,
  startDate: true,
  endDate: true,
  totalPrice: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  rentalSpace: {
    select: {
      id: true,
      location: true,
      size: true,
      price: true,
      vendorId: true,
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
    },
  },
};

const getVendorProfileId = (user) => {
  if (!user.vendorProfile) {
    throw new AppError("Vendor profile not found for this user", 403, "VENDOR_PROFILE_REQUIRED");
  }

  return user.vendorProfile.id;
};

const getBookingScope = (user, query) => {
  const statusFilter = query.status ? { status: query.status } : {};

  if (user.role === ROLES.ADMIN) {
    return statusFilter;
  }

  if (user.role === ROLES.VENDOR) {
    return {
      ...statusFilter,
      rentalSpace: {
        vendorId: getVendorProfileId(user),
      },
    };
  }

  return {
    ...statusFilter,
    userId: user.id,
  };
};

const ensureBookingAccessible = async (bookingId, user) => {
  const booking = await prisma.rentalBooking.findUnique({
    where: { id: bookingId },
    select: bookingSelect,
  });

  if (!booking) {
    throw new AppError("Rental booking not found", 404, "RENTAL_BOOKING_NOT_FOUND");
  }

  if (user.role === ROLES.ADMIN) {
    return booking;
  }

  if (user.role === ROLES.VENDOR && booking.rentalSpace.vendorId === getVendorProfileId(user)) {
    return booking;
  }

  if (user.role === ROLES.CUSTOMER && booking.userId === user.id) {
    return booking;
  }

  throw new AppError("You do not have access to this rental booking", 403, "RENTAL_BOOKING_FORBIDDEN");
};

const calculateRentalDays = (startDate, endDate) => {
  const millisecondsPerDay = 1000 * 60 * 60 * 24;
  const diff = endDate.getTime() - startDate.getTime();
  return Math.ceil(diff / millisecondsPerDay);
};

const listBookings = async (user, query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = getBookingScope(user, query);

  const [items, total] = await Promise.all([
    prisma.rentalBooking.findMany({
      where,
      select: bookingSelect,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.rentalBooking.count({ where }),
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

const getBookingById = async (id, user) => ensureBookingAccessible(id, user);

const createBooking = async (payload, user) => {
  if (user.role !== ROLES.CUSTOMER) {
    throw new AppError("Only customers can create rental bookings", 403, "RENTAL_BOOKING_FORBIDDEN");
  }

  const rentalSpace = await prisma.rentalSpace.findUnique({
    where: { id: payload.rentalSpaceId },
    select: {
      id: true,
      availability: true,
      price: true,
    },
  });

  if (!rentalSpace) {
    throw new AppError("Rental space not found", 404, "RENTAL_SPACE_NOT_FOUND");
  }

  if (!rentalSpace.availability) {
    throw new AppError("Rental space is not available for booking", 400, "RENTAL_SPACE_UNAVAILABLE");
  }

  const overlappingBooking = await prisma.rentalBooking.findFirst({
    where: {
      rentalSpaceId: payload.rentalSpaceId,
      status: {
        in: [BOOKING_STATUS.PENDING, BOOKING_STATUS.CONFIRMED],
      },
      AND: [
        {
          startDate: {
            lt: payload.endDate,
          },
        },
        {
          endDate: {
            gt: payload.startDate,
          },
        },
      ],
    },
  });

  if (overlappingBooking) {
    throw new AppError(
      "Rental space is already booked for the selected period",
      409,
      "RENTAL_BOOKING_CONFLICT"
    );
  }

  const rentalDays = calculateRentalDays(payload.startDate, payload.endDate);
  const totalPrice = Number(rentalSpace.price) * rentalDays;

  return prisma.rentalBooking.create({
    data: {
      userId: user.id,
      rentalSpaceId: payload.rentalSpaceId,
      startDate: payload.startDate,
      endDate: payload.endDate,
      totalPrice,
      status: BOOKING_STATUS.PENDING,
    },
    select: bookingSelect,
  });
};

const updateBookingStatus = async (id, payload, user) => {
  const existingBooking = await ensureBookingAccessible(id, user);

  if (user.role === ROLES.CUSTOMER && payload.status !== BOOKING_STATUS.CANCELLED) {
    throw new AppError("Customers can only cancel their own bookings", 403, "RENTAL_BOOKING_FORBIDDEN");
  }

  return prisma.rentalBooking.update({
    where: { id: existingBooking.id },
    data: {
      status: payload.status,
    },
    select: bookingSelect,
  });
};

module.exports = {
  listBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
};
