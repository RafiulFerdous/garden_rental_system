const { sendSuccess } = require("../../utils/api-response");
const asyncHandler = require("../../utils/async-handler");
const adminService = require("./admin.service");

const listManagedUsers = asyncHandler(async (req, res) => {
  const result = await adminService.listManagedUsers(req.query);

  return sendSuccess(res, {
    message: "Managed users fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getManagedUserById = asyncHandler(async (req, res) => {
  const data = await adminService.getManagedUserById(req.params.id);

  return sendSuccess(res, {
    message: "Managed user fetched successfully",
    data,
  });
});

const updateManagedUser = asyncHandler(async (req, res) => {
  const data = await adminService.updateManagedUser(req.params.id, req.body);

  return sendSuccess(res, {
    message: "Managed user updated successfully",
    data,
  });
});

const listCertifications = asyncHandler(async (req, res) => {
  const result = await adminService.listCertifications(req.query);

  return sendSuccess(res, {
    message: "Certifications fetched successfully",
    data: result.items,
    meta: result.meta,
  });
});

const getCertificationById = asyncHandler(async (req, res) => {
  const data = await adminService.getCertificationById(req.params.id);

  return sendSuccess(res, {
    message: "Certification fetched successfully",
    data,
  });
});

const createCertification = asyncHandler(async (req, res) => {
  const data = await adminService.createCertification(req.params.vendorId, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Certification created successfully",
    data,
  });
});

const updateCertification = asyncHandler(async (req, res) => {
  const data = await adminService.updateCertification(req.params.id, req.body);

  return sendSuccess(res, {
    message: "Certification updated successfully",
    data,
  });
});

module.exports = {
  listManagedUsers,
  getManagedUserById,
  updateManagedUser,
  listCertifications,
  getCertificationById,
  createCertification,
  updateCertification,
};
