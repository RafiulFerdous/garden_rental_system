const asyncHandler = require("../../utils/async-handler");
const { sendSuccess } = require("../../utils/api-response");

const adminDashboard = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: "Admin access granted",
    data: {
      userId: req.user.id,
      role: req.user.role,
      capabilities: ["manage users", "manage vendors", "manage farms", "monitor platform"],
    },
  });
});

const vendorDashboard = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: "Vendor access granted",
    data: {
      userId: req.user.id,
      role: req.user.role,
      vendorProfile: req.user.vendorProfile,
      capabilities: ["manage farm spaces", "list produce", "track harvests"],
    },
  });
});

const customerDashboard = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: "Customer access granted",
    data: {
      userId: req.user.id,
      role: req.user.role,
      capabilities: ["rent farm spaces", "purchase produce", "track plants", "use community"],
    },
  });
});

module.exports = {
  adminDashboard,
  vendorDashboard,
  customerDashboard,
};
