const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const communityForumService = require("./community-forum.service");

const listPosts = asyncHandler(async (req, res) => {
  const result = await communityForumService.listPosts(req.query);

  return sendSuccess(res, {
    message: "Community posts fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getPostById = asyncHandler(async (req, res) => {
  const data = await communityForumService.getPostById(req.params.id);

  return sendSuccess(res, {
    message: "Community post fetched successfully",
    data,
  });
});

const createPost = asyncHandler(async (req, res) => {
  const data = await communityForumService.createPost(req.body, req.user);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Community post created successfully",
    data,
  });
});

const updatePost = asyncHandler(async (req, res) => {
  const data = await communityForumService.updatePost(req.params.id, req.body, req.user);

  return sendSuccess(res, {
    message: "Community post updated successfully",
    data,
  });
});

const deletePost = asyncHandler(async (req, res) => {
  await communityForumService.deletePost(req.params.id, req.user);

  return sendSuccess(res, {
    message: "Community post deleted successfully",
    data: null,
  });
});

module.exports = {
  listPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
};
