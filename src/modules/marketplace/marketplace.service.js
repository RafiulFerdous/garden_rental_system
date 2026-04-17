const { prisma } = require("../../../lib/prisma");
const { ROLES } = require("../../constants/roles");
const { MARKETPLACE_LISTING_STATUS } = require("../../constants/marketplace-listing-status");
const { MARKETPLACE_ORDER_STATUS } = require("../../constants/marketplace-order-status");
const { MARKETPLACE_PAYMENT_STATUS } = require("../../constants/marketplace-payment-status");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");
const AppError = require("../../utils/app-error");

const listingSelect = {
  id: true,
  sellerId: true,
  title: true,
  description: true,
  category: true,
  unitPrice: true,
  quantity: true,
  status: true,
  location: true,
  createdAt: true,
  updatedAt: true,
  seller: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
};

const orderSelect = {
  id: true,
  listingId: true,
  buyerId: true,
  sellerId: true,
  quantity: true,
  unitPrice: true,
  totalAmount: true,
  status: true,
  orderedAt: true,
  createdAt: true,
  updatedAt: true,
  listing: {
    select: {
      id: true,
      title: true,
      category: true,
      location: true,
    },
  },
  buyer: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  seller: {
    select: {
      id: true,
      name: true,
      email: true,
    },
  },
  transactions: {
    select: {
      id: true,
      amount: true,
      transactionType: true,
      paymentMethod: true,
      paymentStatus: true,
      transactionDate: true,
      reference: true,
      notes: true,
    },
    orderBy: {
      transactionDate: "desc",
    },
  },
};

const ensureCustomer = (user) => {
  if (user.role !== ROLES.CUSTOMER) {
    throw new AppError(
      "Only customers can use the marketplace buy/sell flow",
      403,
      "MARKETPLACE_FORBIDDEN"
    );
  }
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

const ensureListingExists = async (id) => {
  const listing = await prisma.marketplaceListing.findUnique({
    where: { id },
    select: listingSelect,
  });

  if (!listing) {
    throw new AppError("Marketplace listing not found", 404, "MARKETPLACE_LISTING_NOT_FOUND");
  }

  return listing;
};

const ensureOwnedListing = async (id, user) => {
  ensureCustomer(user);
  const listing = await ensureListingExists(id);

  if (listing.sellerId !== user.id) {
    throw new AppError(
      "You can only manage your own marketplace listings",
      403,
      "MARKETPLACE_LISTING_FORBIDDEN"
    );
  }

  return listing;
};

const ensureOrderAccess = async (id, user) => {
  ensureCustomer(user);

  const order = await prisma.marketplaceOrder.findUnique({
    where: { id },
    select: orderSelect,
  });

  if (!order) {
    throw new AppError("Marketplace order not found", 404, "MARKETPLACE_ORDER_NOT_FOUND");
  }

  if (order.buyerId !== user.id && order.sellerId !== user.id) {
    throw new AppError(
      "You do not have access to this marketplace order",
      403,
      "MARKETPLACE_ORDER_FORBIDDEN"
    );
  }

  return order;
};

const listPublicListings = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const price = buildPriceFilter(query);
  const where = {
    status: query.status || MARKETPLACE_LISTING_STATUS.ACTIVE,
    quantity: {
      gt: 0,
    },
    ...(query.category ? { category: query.category } : {}),
    ...(query.location
      ? {
          location: {
            contains: query.location,
            mode: "insensitive",
          },
        }
      : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(price ? { unitPrice: price } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.marketplaceListing.findMany({
      where,
      select: listingSelect,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
    }),
    prisma.marketplaceListing.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const listMyListings = async (user, query) => {
  ensureCustomer(user);
  const { page, limit, skip } = parsePagination(query);
  const price = buildPriceFilter(query);
  const where = {
    sellerId: user.id,
    ...(query.category ? { category: query.category } : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.location
      ? {
          location: {
            contains: query.location,
            mode: "insensitive",
          },
        }
      : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" } },
            { description: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(price ? { unitPrice: price } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.marketplaceListing.findMany({
      where,
      select: listingSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.marketplaceListing.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getPublicListingById = async (id) => ensureListingExists(id);

const getOwnedListingById = async (id, user) => ensureOwnedListing(id, user);

const createListing = async (payload, user) => {
  ensureCustomer(user);

  return prisma.marketplaceListing.create({
    data: {
      sellerId: user.id,
      title: payload.title,
      description: payload.description,
      category: payload.category,
      unitPrice: payload.unitPrice,
      quantity: payload.quantity,
      status: payload.status,
      location: payload.location,
    },
    select: listingSelect,
  });
};

const updateListing = async (id, payload, user) => {
  const listing = await ensureOwnedListing(id, user);

  return prisma.marketplaceListing.update({
    where: { id: listing.id },
    data: {
      title: payload.title,
      description: payload.description,
      category: payload.category,
      unitPrice: payload.unitPrice,
      quantity: payload.quantity,
      status:
        payload.status ||
        (payload.quantity === 0 ? MARKETPLACE_LISTING_STATUS.SOLD_OUT : undefined),
      location: payload.location,
    },
    select: listingSelect,
  });
};

const deleteListing = async (id, user) => {
  const listing = await ensureOwnedListing(id, user);

  await prisma.marketplaceListing.delete({
    where: { id: listing.id },
  });

  return null;
};

const purchaseListing = async (listingId, payload, user) => {
  ensureCustomer(user);
  const listing = await ensureListingExists(listingId);

  if (listing.sellerId === user.id) {
    throw new AppError("You cannot buy your own marketplace listing", 400, "MARKETPLACE_SELF_PURCHASE");
  }

  if (listing.status !== MARKETPLACE_LISTING_STATUS.ACTIVE) {
    throw new AppError("Listing is not active for purchase", 400, "MARKETPLACE_LISTING_INACTIVE");
  }

  if (listing.quantity < payload.quantity) {
    throw new AppError("Requested quantity exceeds available stock", 400, "MARKETPLACE_INSUFFICIENT_STOCK");
  }

  const totalAmount = Number(listing.unitPrice) * payload.quantity;

  return prisma.$transaction(async (tx) => {
    const updatedListing = await tx.marketplaceListing.update({
      where: { id: listing.id },
      data: {
        quantity: {
          decrement: payload.quantity,
        },
      },
      select: {
        quantity: true,
      },
    });

    const order = await tx.marketplaceOrder.create({
      data: {
        listingId: listing.id,
        buyerId: user.id,
        sellerId: listing.sellerId,
        quantity: payload.quantity,
        unitPrice: listing.unitPrice,
        totalAmount,
        status:
          payload.paymentStatus === MARKETPLACE_PAYMENT_STATUS.PAID
            ? MARKETPLACE_ORDER_STATUS.PAID
            : MARKETPLACE_ORDER_STATUS.PENDING,
      },
      select: orderSelect,
    });

    await tx.marketplaceTransaction.create({
      data: {
        orderId: order.id,
        listingId: listing.id,
        buyerId: user.id,
        sellerId: listing.sellerId,
        amount: totalAmount,
        transactionType: payload.transactionType,
        paymentMethod: payload.paymentMethod,
        paymentStatus: payload.paymentStatus,
        reference: payload.reference,
        notes: payload.notes,
      },
    });

    if (updatedListing.quantity === 0) {
      await tx.marketplaceListing.update({
        where: { id: listing.id },
        data: {
          status: MARKETPLACE_LISTING_STATUS.SOLD_OUT,
        },
      });
    }

    return tx.marketplaceOrder.findUnique({
      where: { id: order.id },
      select: orderSelect,
    });
  });
};

const listMyOrders = async (user, query) => {
  ensureCustomer(user);
  const { page, limit, skip } = parsePagination(query);
  const where = {
    ...(query.side === "SELLING"
      ? { sellerId: user.id }
      : query.side === "BUYING"
        ? { buyerId: user.id }
        : {
            OR: [{ buyerId: user.id }, { sellerId: user.id }],
          }),
    ...(query.status ? { status: query.status } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.marketplaceOrder.findMany({
      where,
      select: orderSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.marketplaceOrder.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getOrderById = async (id, user) => ensureOrderAccess(id, user);

const updateOrderStatus = async (id, payload, user) => {
  const order = await ensureOrderAccess(id, user);

  if (
    payload.status === MARKETPLACE_ORDER_STATUS.COMPLETED &&
    order.sellerId !== user.id
  ) {
    throw new AppError(
      "Only the seller can complete a marketplace order",
      403,
      "MARKETPLACE_ORDER_FORBIDDEN"
    );
  }

  if (
    payload.status === MARKETPLACE_ORDER_STATUS.CANCELLED &&
    order.buyerId !== user.id &&
    order.sellerId !== user.id
  ) {
    throw new AppError(
      "Only the buyer or seller can cancel this marketplace order",
      403,
      "MARKETPLACE_ORDER_FORBIDDEN"
    );
  }

  return prisma.$transaction(async (tx) => {
    const updatedOrder = await tx.marketplaceOrder.update({
      where: { id: order.id },
      data: {
        status: payload.status,
      },
      select: orderSelect,
    });

    if (
      payload.status === MARKETPLACE_ORDER_STATUS.CANCELLED &&
      order.status !== MARKETPLACE_ORDER_STATUS.CANCELLED
    ) {
      await tx.marketplaceListing.update({
        where: { id: order.listingId },
        data: {
          quantity: {
            increment: order.quantity,
          },
          status: MARKETPLACE_LISTING_STATUS.ACTIVE,
        },
      });

      await tx.marketplaceTransaction.create({
        data: {
          orderId: order.id,
          listingId: order.listingId,
          buyerId: order.buyerId,
          sellerId: order.sellerId,
          amount: order.totalAmount,
          transactionType: "REFUND",
          paymentMethod:
            order.transactions[0]?.paymentMethod || "CASH",
          paymentStatus: "REFUNDED",
          notes: "Marketplace order cancelled and stock restored.",
        },
      });
    }

    return tx.marketplaceOrder.findUnique({
      where: { id: order.id },
      select: orderSelect,
    });
  });
};

module.exports = {
  listPublicListings,
  listMyListings,
  getPublicListingById,
  getOwnedListingById,
  createListing,
  updateListing,
  deleteListing,
  purchaseListing,
  listMyOrders,
  getOrderById,
  updateOrderStatus,
};
