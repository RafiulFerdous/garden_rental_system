const bcrypt = require("bcryptjs");
const { prisma } = require("../../../lib/prisma");
const { ROLES, PUBLIC_REGISTRATION_ROLES } = require("../../constants/roles");
const { USER_STATUS } = require("../../constants/user-status");
const env = require("../../config/env");
const AppError = require("../../utils/app-error");
const pickUserResponse = require("../../utils/pick-user-response");
const { signAccessToken } = require("../../utils/jwt");

const normalizeRole = (role) => (role ? role.toUpperCase() : ROLES.CUSTOMER);

const buildAuthResponse = (user) => ({
  token: signAccessToken({
    userId: user.id,
    role: user.role,
  }),
  user: pickUserResponse(user),
});

const register = async (payload) => {
  const { name, email, password, role, farmName, farmLocation, adminRegistrationKey } = payload;

  if (!name || !email || !password) {
    throw new AppError("name, email, and password are required", 400, "VALIDATION_ERROR");
  }

  const normalizedRole = normalizeRole(role);

  const canRegisterPublicRole = PUBLIC_REGISTRATION_ROLES.includes(normalizedRole);
  const canRegisterAdmin =
    normalizedRole === ROLES.ADMIN &&
    env.adminRegistrationKey &&
    adminRegistrationKey === env.adminRegistrationKey;

  if (!canRegisterPublicRole && !canRegisterAdmin) {
    throw new AppError(
      "Only CUSTOMER or VENDOR can register publicly. ADMIN requires a valid bootstrap key",
      400,
      "INVALID_ROLE"
    );
  }

  if (normalizedRole === ROLES.VENDOR && (!farmName || !farmLocation)) {
    throw new AppError(
      "farmName and farmLocation are required for vendor registration",
      400,
      "VALIDATION_ERROR"
    );
  }

  const normalizedEmail = email.toLowerCase();
  const existingUser = await prisma.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUser) {
    throw new AppError("User with this email already exists", 409, "CONFLICT");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.$transaction(async (tx) => {
    const createdUser = await tx.user.create({
      data: {
        name,
        email: normalizedEmail,
        password: hashedPassword,
        role: normalizedRole,
        status:
          normalizedRole === ROLES.VENDOR ? USER_STATUS.PENDING : USER_STATUS.ACTIVE,
      },
    });

    if (normalizedRole === ROLES.VENDOR) {
      await tx.vendorProfile.create({
        data: {
          userId: createdUser.id,
          farmName,
          farmLocation,
          certificationStatus: "PENDING",
        },
      });
    }

    return tx.user.findUnique({
      where: { id: createdUser.id },
      include: { vendorProfile: true },
    });
  });

  return buildAuthResponse(user);
};

const login = async (payload) => {
  const { email, password } = payload;

  if (!email || !password) {
    throw new AppError("email and password are required", 400, "VALIDATION_ERROR");
  }

  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { vendorProfile: true },
  });

  if (!user) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  const isValidPassword = await bcrypt.compare(password, user.password);

  if (!isValidPassword) {
    throw new AppError("Invalid email or password", 401, "INVALID_CREDENTIALS");
  }

  if (user.status === USER_STATUS.INACTIVE) {
    throw new AppError("Account is inactive", 403, "ACCOUNT_INACTIVE");
  }

  return buildAuthResponse(user);
};

const getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { vendorProfile: true },
  });

  if (!user) {
    throw new AppError("User not found", 404, "USER_NOT_FOUND");
  }

  return pickUserResponse(user);
};

module.exports = {
  register,
  login,
  getMe,
};
