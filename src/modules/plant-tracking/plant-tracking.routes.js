const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const plantTrackingController = require("./plant-tracking.controller");
const {
  plantListSchema,
  plantCreateSchema,
  plantUpdateSchema,
  plantIdSchema,
  plantTrackingLogCreateSchema,
} = require("./plant-tracking.validation");

const router = express.Router();

router.use(protect, authorize(ROLES.CUSTOMER));

router.get("/", validate(plantListSchema), plantTrackingController.listPlants);
router.get("/:id", validate(plantIdSchema), plantTrackingController.getPlantById);
router.post("/", validate(plantCreateSchema), plantTrackingController.createPlant);
router.patch("/:id", validate(plantUpdateSchema), plantTrackingController.updatePlant);
router.delete("/:id", validate(plantIdSchema), plantTrackingController.deletePlant);
router.get("/:id/logs", validate(plantIdSchema), plantTrackingController.listTrackingLogs);
router.post("/:id/logs", validate(plantTrackingLogCreateSchema), plantTrackingController.createTrackingLog);

module.exports = router;
