const { z } = require("zod");
const { ROLES } = require("../../constants/roles");

const roleEnum = z.enum([ROLES.ADMIN, ROLES.VENDOR, ROLES.CUSTOMER]);

const registerBodySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().transform((value) => value.toLowerCase()),
    password: z.string().min(6).max(100),
    role: roleEnum.optional().default(ROLES.CUSTOMER),
    farmName: z.string().trim().min(2).max(120).optional(),
    farmLocation: z.string().trim().min(2).max(180).optional(),
    adminRegistrationKey: z.string().min(1).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.role === ROLES.VENDOR) {
      if (!data.farmName) {
        ctx.addIssue({
          code: "custom",
          path: ["farmName"],
          message: "farmName is required for vendor registration",
        });
      }

      if (!data.farmLocation) {
        ctx.addIssue({
          code: "custom",
          path: ["farmLocation"],
          message: "farmLocation is required for vendor registration",
        });
      }
    }

    if (data.role === ROLES.ADMIN && !data.adminRegistrationKey) {
      ctx.addIssue({
        code: "custom",
        path: ["adminRegistrationKey"],
        message: "adminRegistrationKey is required for admin registration",
      });
    }
  });

const loginBodySchema = z.object({
  email: z.string().trim().email().transform((value) => value.toLowerCase()),
  password: z.string().min(6).max(100),
});

const registerSchema = z.object({
  body: registerBodySchema,
  params: z.object({}),
  query: z.object({}),
});

const loginSchema = z.object({
  body: loginBodySchema,
  params: z.object({}),
  query: z.object({}),
});

module.exports = {
  registerSchema,
  loginSchema,
};
