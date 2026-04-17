const asyncHandler = require("../../utils/async-handler");
const { sendSuccess } = require("../../utils/api-response");
const authService = require("./auth.service");

const register = asyncHandler(async (req, res) => {
  const data = await authService.register(req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Registration successful",
    data,
  });
});

const login = asyncHandler(async (req, res) => {
  const data = await authService.login(req.body);

  return sendSuccess(res, {
    message: "Login successful",
    data,
  });
});

const getMe = asyncHandler(async (req, res) => {
  const data = await authService.getMe(req.user.id);

  return sendSuccess(res, {
    message: "Authenticated user fetched successfully",
    data,
  });
});

module.exports = {
  register,
  login,
  getMe,
};
