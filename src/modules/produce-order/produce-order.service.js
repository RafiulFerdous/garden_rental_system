const { prisma } = require("../../../lib/prisma");
const { ORDER_STATUS } = require("../../constants/order-status");
const { ROLES } = require("../../constants/roles");
const AppError = require("../../utils/app-error");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const orderSelect = {
  id: true,
  userId: true,
  produceId: true,
  vendorId: true,
  quantity: true,
  totalPrice: true,
  status: true,
  orderDate: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  produce: {
    select: {
      id: true,
      name: true,
      price: true,
      category: true,
    },
  },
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

const getVendorProfileId = (user) => {
  if (!user.vendorProfile) {
    throw new AppError("Vendor profile not found for this user", 403, "VENDOR_PROFILE_REQUIRED");
  }

  return user.vendorProfile.id;
};

const getOrderScope = (user, query) => {
  const statusFilter = query.status ? { status: query.status } : {};

  if (user.role === ROLES.ADMIN) {
    return statusFilter;
  }

  if (user.role === ROLES.VENDOR) {
    return { ...statusFilter, vendorId: getVendorProfileId(user) };
  }

  return { ...statusFilter, userId: user.id };
};

const ensureOrderAccess = async (id, user) => {
  const order = await prisma.order.findUnique({
    where: { id },
    select: orderSelect,
  });

  if (!order) {
    throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  }

  if (user.role === ROLES.ADMIN) {
    return order;
  }

  if (user.role === ROLES.VENDOR && order.vendorId === getVendorProfileId(user)) {
    return order;
  }

  if (user.role === ROLES.CUSTOMER && order.userId === user.id) {
    return order;
  }

  throw new AppError("You do not have access to this order", 403, "ORDER_FORBIDDEN");
};

const listOrders = async (user, query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = getOrderScope(user, query);

  const [items, total] = await Promise.all([
    prisma.order.findMany({
      where,
      select: orderSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.order.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getOrderById = async (id, user) => ensureOrderAccess(id, user);

const createOrder = async (payload, user) => {
  if (user.role !== ROLES.CUSTOMER) {
    throw new AppError("Only customers can purchase produce", 403, "ORDER_FORBIDDEN");
  }

  const produce = await prisma.produce.findUnique({
    where: { id: payload.produceId },
    select: {
      id: true,
      vendorId: true,
      price: true,
      availableQuantity: true,
    },
  });

  if (!produce) {
    throw new AppError("Produce not found", 404, "PRODUCE_NOT_FOUND");
  }

  if (produce.availableQuantity < payload.quantity) {
    throw new AppError("Insufficient produce quantity available", 400, "INSUFFICIENT_STOCK");
  }

  const totalPrice = Number(produce.price) * payload.quantity;

  return prisma.$transaction(async (tx) => {
    await tx.produce.update({
      where: { id: produce.id },
      data: {
        availableQuantity: {
          decrement: payload.quantity,
        },
      },
    });

    return tx.order.create({
      data: {
        userId: user.id,
        produceId: produce.id,
        vendorId: produce.vendorId,
        quantity: payload.quantity,
        totalPrice,
        status: ORDER_STATUS.PENDING,
      },
      select: orderSelect,
    });
  });
};

const updateOrderStatus = async (id, payload, user) => {
  const order = await ensureOrderAccess(id, user);

  if (user.role === ROLES.CUSTOMER && payload.status !== ORDER_STATUS.CANCELLED) {
    throw new AppError("Customers can only cancel their orders", 403, "ORDER_FORBIDDEN");
  }

  const updatedOrder = await prisma.$transaction(async (tx) => {
    const nextOrder = await tx.order.update({
      where: { id: order.id },
      data: { status: payload.status },
      select: orderSelect,
    });

    if (
      payload.status === ORDER_STATUS.CANCELLED &&
      order.status !== ORDER_STATUS.CANCELLED
    ) {
      await tx.produce.update({
        where: { id: order.produceId },
        data: {
          availableQuantity: {
            increment: order.quantity,
          },
        },
      });
    }

    return nextOrder;
  });

  return updatedOrder;
};

module.exports = {
  listOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
};
