const { prisma } = require("../../../lib/prisma");
const { ROLES } = require("../../constants/roles");
const AppError = require("../../utils/app-error");
const { parsePagination, buildPaginationMeta } = require("../../utils/pagination");

const communityPostSelect = {
  id: true,
  userId: true,
  title: true,
  category: true,
  postContent: true,
  postDate: true,
  createdAt: true,
  updatedAt: true,
  user: {
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
    },
  },
};

const ensureCustomerRole = (user) => {
  if (user.role !== ROLES.CUSTOMER) {
    throw new AppError(
      "Only customers can interact with the community forum",
      403,
      "COMMUNITY_FORUM_FORBIDDEN"
    );
  }
};

const ensurePostExists = async (id) => {
  const post = await prisma.communityPost.findUnique({
    where: { id },
    select: communityPostSelect,
  });

  if (!post) {
    throw new AppError("Community post not found", 404, "COMMUNITY_POST_NOT_FOUND");
  }

  return post;
};

const ensurePostOwnership = async (id, user) => {
  ensureCustomerRole(user);
  const post = await ensurePostExists(id);

  if (post.userId !== user.id) {
    throw new AppError(
      "You can only manage your own community posts",
      403,
      "COMMUNITY_POST_FORBIDDEN"
    );
  }

  return post;
};

const listPosts = async (query) => {
  const { page, limit, skip } = parsePagination(query);
  const where = {
    ...(query.category ? { category: query.category } : {}),
    ...(query.search
      ? {
          OR: [
            { title: { contains: query.search, mode: "insensitive" } },
            { postContent: { contains: query.search, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [items, total] = await Promise.all([
    prisma.communityPost.findMany({
      where,
      select: communityPostSelect,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    prisma.communityPost.count({ where }),
  ]);

  return {
    items,
    meta: buildPaginationMeta({ page, limit, total }),
  };
};

const getPostById = async (id) => ensurePostExists(id);

const createPost = async (payload, user) => {
  ensureCustomerRole(user);

  return prisma.communityPost.create({
    data: {
      userId: user.id,
      title: payload.title,
      category: payload.category,
      postContent: payload.postContent,
    },
    select: communityPostSelect,
  });
};

const updatePost = async (id, payload, user) => {
  await ensurePostOwnership(id, user);

  return prisma.communityPost.update({
    where: { id },
    data: {
      title: payload.title,
      category: payload.category,
      postContent: payload.postContent,
    },
    select: communityPostSelect,
  });
};

const deletePost = async (id, user) => {
  await ensurePostOwnership(id, user);

  await prisma.communityPost.delete({
    where: { id },
  });

  return null;
};

module.exports = {
  listPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
