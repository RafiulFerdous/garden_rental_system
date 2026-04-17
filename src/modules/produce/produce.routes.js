const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const produceController = require("./produce.controller");
const {
  produceListSchema,
  produceCreateSchema,
  produceUpdateSchema,
  produceIdSchema,
  harvestCreateSchema,
} = require("./produce.validation");

const router = express.Router();

router.get("/search", validate(produceListSchema), produceController.searchPublicProduce);
router.get("/public/:id", validate(produceIdSchema), produceController.getPublicProduceById);

router.use(protect, authorize(ROLES.ADMIN, ROLES.VENDOR));

router.get("/", validate(produceListSchema), produceController.listProduce);
router.get("/:id", validate(produceIdSchema), produceController.getProduceById);
router.post("/", validate(produceCreateSchema), produceController.createProduce);
router.patch("/:id", validate(produceUpdateSchema), produceController.updateProduce);
router.delete("/:id", validate(produceIdSchema), produceController.deleteProduce);
router.get("/:id/harvests", validate(produceIdSchema), produceController.listHarvests);
router.post("/:id/harvests", validate(harvestCreateSchema), produceController.createHarvest);

module.exports = router;
