const express = require("express");
const { ROLES } = require("../../constants/roles");
const { protect, authorize } = require("../../middleware/auth.middleware");
const validate = require("../../middleware/validate.middleware");
const marketplaceController = require("./marketplace.controller");
const {
  marketplaceListingListSchema,
  marketplaceListingCreateSchema,
  marketplaceListingUpdateSchema,
  marketplaceListingIdSchema,
  marketplacePurchaseSchema,
  marketplaceOrderListSchema,
  marketplaceOrderIdSchema,
  marketplaceOrderStatusUpdateSchema,
} = require("./marketplace.validation");

const router = express.Router();

router.get("/listings", validate(marketplaceListingListSchema), marketplaceController.listPublicListings);
router.get("/listings/:id", validate(marketplaceListingIdSchema), marketplaceController.getPublicListingById);

router.use(protect, authorize(ROLES.CUSTOMER));

router.get("/my-listings", validate(marketplaceListingListSchema), marketplaceController.listMyListings);
router.get("/my-listings/:id", validate(marketplaceListingIdSchema), marketplaceController.getOwnedListingById);
router.post("/listings", validate(marketplaceListingCreateSchema), marketplaceController.createListing);
router.patch("/listings/:id", validate(marketplaceListingUpdateSchema), marketplaceController.updateListing);
router.delete("/listings/:id", validate(marketplaceListingIdSchema), marketplaceController.deleteListing);
router.post("/listings/:id/purchase", validate(marketplacePurchaseSchema), marketplaceController.purchaseListing);

router.get("/orders", validate(marketplaceOrderListSchema), marketplaceController.listMyOrders);
router.get("/orders/:id", validate(marketplaceOrderIdSchema), marketplaceController.getOrderById);
router.patch("/orders/:id/status", validate(marketplaceOrderStatusUpdateSchema), marketplaceController.updateOrderStatus);

module.exports = router;
