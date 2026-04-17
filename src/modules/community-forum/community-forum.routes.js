const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const communityForumController = require("./community-forum.controller");
const {
  communityPostListSchema,
  communityPostCreateSchema,
  communityPostUpdateSchema,
  communityPostIdSchema,
} = require("./community-forum.validation");

const router = express.Router();

router.get("/", validate(communityPostListSchema), communityForumController.listPosts);
router.get("/:id", validate(communityPostIdSchema), communityForumController.getPostById);

router.use(protect, authorize(ROLES.CUSTOMER));

router.post("/", validate(communityPostCreateSchema), communityForumController.createPost);
router.patch("/:id", validate(communityPostUpdateSchema), communityForumController.updatePost);
router.delete("/:id", validate(communityPostIdSchema), communityForumController.deletePost);

module.exports = router;
