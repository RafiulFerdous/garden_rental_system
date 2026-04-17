const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const adminController = require("./admin.controller");
const {
  adminUserListSchema,
  adminUserIdSchema,
  adminUserUpdateSchema,
  certificationListSchema,
  certificationCreateSchema,
  certificationIdSchema,
  certificationUpdateSchema,
} = require("./admin.validation");

const router = express.Router();

router.use(protect, authorize(ROLES.ADMIN));

router.get("/users", validate(adminUserListSchema), adminController.listManagedUsers);
router.get("/users/:id", validate(adminUserIdSchema), adminController.getManagedUserById);
router.patch("/users/:id", validate(adminUserUpdateSchema), adminController.updateManagedUser);

router.get("/certifications", validate(certificationListSchema), adminController.listCertifications);
router.get("/certifications/:id", validate(certificationIdSchema), adminController.getCertificationById);
router.post(
  "/vendors/:vendorId/certifications",
  validate(certificationCreateSchema),
  adminController.createCertification
);
router.patch(
  "/certifications/:id",
  validate(certificationUpdateSchema),
  adminController.updateCertification
);

module.exports = router;
