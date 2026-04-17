const { z } = require("zod");
const { ROLES } = require("../../constants/roles");
const { USER_STATUS } = require("../../constants/user-status");
const { CERTIFICATION_STATUS } = require("../../constants/certification-status");

const manageableRoleEnum = z.enum([ROLES.VENDOR, ROLES.CUSTOMER]);

const userListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  role: manageableRoleEnum.optional(),
  status: z
    .enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE, USER_STATUS.PENDING])
    .optional(),
  search: z.string().trim().min(1).max(120).optional(),
});

const certificationListQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  vendorId: z.coerce.number().int().positive().optional(),
  status: z
    .enum([
      CERTIFICATION_STATUS.PENDING,
      CERTIFICATION_STATUS.APPROVED,
      CERTIFICATION_STATUS.REJECTED,
    ])
    .optional(),
});

const userIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const vendorIdParamsSchema = z.object({
  vendorId: z.coerce.number().int().positive(),
});

const certificationIdParamsSchema = z.object({
  id: z.coerce.number().int().positive(),
});

const updateManagedUserBodySchema = z
  .object({
    name: z.string().trim().min(2).max(100).optional(),
    status: z
      .enum([USER_STATUS.ACTIVE, USER_STATUS.INACTIVE, USER_STATUS.PENDING])
      .optional(),
    role: manageableRoleEnum.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

const createCertificationBodySchema = z.object({
  certifyingAgency: z.string().trim().min(2).max(120),
  certificationDate: z.coerce.date(),
  status: z
    .enum([
      CERTIFICATION_STATUS.PENDING,
      CERTIFICATION_STATUS.APPROVED,
      CERTIFICATION_STATUS.REJECTED,
    ])
    .default(CERTIFICATION_STATUS.PENDING),
  notes: z.string().trim().max(500).optional(),
});

const updateCertificationBodySchema = z
  .object({
    certifyingAgency: z.string().trim().min(2).max(120).optional(),
    certificationDate: z.coerce.date().optional(),
    status: z
      .enum([
        CERTIFICATION_STATUS.PENDING,
        CERTIFICATION_STATUS.APPROVED,
        CERTIFICATION_STATUS.REJECTED,
      ])
      .optional(),
    notes: z.string().trim().max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required for update",
  });

const adminUserListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: userListQuerySchema,
});

const adminUserIdSchema = z.object({
  body: z.object({}),
  params: userIdParamsSchema,
  query: z.object({}),
});

const adminUserUpdateSchema = z.object({
  body: updateManagedUserBodySchema,
  params: userIdParamsSchema,
  query: z.object({}),
});

const certificationListSchema = z.object({
  body: z.object({}),
  params: z.object({}),
  query: certificationListQuerySchema,
});

const certificationCreateSchema = z.object({
  body: createCertificationBodySchema,
  params: vendorIdParamsSchema,
  query: z.object({}),
});

const certificationIdSchema = z.object({
  body: z.object({}),
  params: certificationIdParamsSchema,
  query: z.object({}),
});

const certificationUpdateSchema = z.object({
  body: updateCertificationBodySchema,
  params: certificationIdParamsSchema,
  query: z.object({}),
});

module.exports = {
  adminUserListSchema,
  adminUserIdSchema,
  adminUserUpdateSchema,
  certificationListSchema,
  certificationCreateSchema,
  certificationIdSchema,
  certificationUpdateSchema,
};
