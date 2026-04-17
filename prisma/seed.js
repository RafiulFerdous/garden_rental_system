require("dotenv").config();

const bcrypt = require("bcryptjs");
const { prisma, closeDatabase } = require("../lib/prisma");
const { ROLES } = require("../src/constants/roles");
const { USER_STATUS } = require("../src/constants/user-status");
const { CERTIFICATION_STATUS } = require("../src/constants/certification-status");

const VENDOR_COUNT = 10;
const CUSTOMER_COUNT = 10;
const PRODUCTS_PER_VENDOR = 10;

const productCatalog = [
  { name: "Organic Tomato", category: "Vegetables", description: "Fresh rooftop-grown tomatoes." },
  { name: "Butterhead Lettuce", category: "Leafy Greens", description: "Crisp hydroponic lettuce heads." },
  { name: "Thai Basil", category: "Herbs", description: "Aromatic basil ideal for cooking." },
  { name: "Spinach Bundle", category: "Leafy Greens", description: "Nutrient-rich urban farm spinach." },
  { name: "Bell Pepper", category: "Vegetables", description: "Sweet peppers harvested weekly." },
  { name: "Strawberry Pack", category: "Fruits", description: "Locally grown pesticide-conscious strawberries." },
  { name: "Microgreens Mix", category: "Microgreens", description: "Nutrient-dense chef-grade microgreens." },
  { name: "Cucumber Basket", category: "Vegetables", description: "Cool and crisp greenhouse cucumbers." },
  { name: "Mint Leaves", category: "Herbs", description: "Fresh mint bunch for tea and cooking." },
  { name: "Eggplant Harvest", category: "Vegetables", description: "Glossy eggplants from container beds." },
];

const createAdminUser = async (hashedPassword) =>
  prisma.user.create({
    data: {
      name: "Platform Admin",
      email: "admin@garden.local",
      password: hashedPassword,
      role: ROLES.ADMIN,
      status: USER_STATUS.ACTIVE,
    },
  });

const createCustomerUsers = async (hashedPassword) => {
  const customers = [];

  for (let index = 1; index <= CUSTOMER_COUNT; index += 1) {
    const customer = await prisma.user.create({
      data: {
        name: `Customer ${index}`,
        email: `customer${index}@garden.local`,
        password: hashedPassword,
        role: ROLES.CUSTOMER,
        status: USER_STATUS.ACTIVE,
      },
    });

    customers.push(customer);
  }

  return customers;
};

const createVendorsAndProducts = async (hashedPassword) => {
  const vendors = [];
  const products = [];

  for (let vendorIndex = 1; vendorIndex <= VENDOR_COUNT; vendorIndex += 1) {
    const vendorUser = await prisma.user.create({
      data: {
        name: `Vendor ${vendorIndex}`,
        email: `vendor${vendorIndex}@garden.local`,
        password: hashedPassword,
        role: ROLES.VENDOR,
        status: USER_STATUS.ACTIVE,
        vendorProfile: {
          create: {
            farmName: `Urban Farm ${vendorIndex}`,
            farmLocation: `Dhaka Zone ${vendorIndex}`,
            certificationStatus: "APPROVED",
          },
        },
      },
      include: {
        vendorProfile: true,
      },
    });

    vendors.push(vendorUser);

    await prisma.rentalSpace.create({
      data: {
        vendorId: vendorUser.vendorProfile.id,
        location: `Block ${vendorIndex}, Dhaka`,
        size: `${100 + vendorIndex * 10} sq ft`,
        price: (1500 + vendorIndex * 100).toFixed(2),
        availability: true,
      },
    });

    await prisma.sustainabilityCert.create({
      data: {
        vendorId: vendorUser.vendorProfile.id,
        certifyingAgency: "Urban Agriculture Board",
        certificationDate: new Date("2026-01-01T00:00:00.000Z"),
        status: CERTIFICATION_STATUS.APPROVED,
        reviewedAt: new Date("2026-01-02T00:00:00.000Z"),
        notes: "Seeded approved certification.",
      },
    });

    for (let productIndex = 0; productIndex < PRODUCTS_PER_VENDOR; productIndex += 1) {
      const template = productCatalog[productIndex % productCatalog.length];
      const sequence = (vendorIndex - 1) * PRODUCTS_PER_VENDOR + productIndex + 1;

      const product = await prisma.produce.create({
        data: {
          vendorId: vendorUser.vendorProfile.id,
          name: `${template.name} ${sequence}`,
          description: template.description,
          price: (50 + sequence * 2.5).toFixed(2),
          category: template.category,
          certificationStatus: "CERTIFIED",
          availableQuantity: 20 + sequence,
        },
      });

      products.push(product);
    }
  }

  return {
    vendors,
    products,
  };
};

const resetDatabase = async () => {
  await prisma.order.deleteMany();
  await prisma.communityPost.deleteMany();
  await prisma.produce.deleteMany();
  await prisma.rentalSpace.deleteMany();
  await prisma.sustainabilityCert.deleteMany();
  await prisma.vendorProfile.deleteMany();
  await prisma.user.deleteMany();
};

const main = async () => {
  const hashedPassword = await bcrypt.hash("password123", 12);

  await resetDatabase();

  const admin = await createAdminUser(hashedPassword);
  const customers = await createCustomerUsers(hashedPassword);
  const { vendors, products } = await createVendorsAndProducts(hashedPassword);

  console.log("Seed completed successfully.");
  console.log(
    JSON.stringify(
      {
        roles: [ROLES.ADMIN, ROLES.VENDOR, ROLES.CUSTOMER],
        admin: 1,
        customers: customers.length,
        vendors: vendors.length,
        products: products.length,
        defaultPassword: "password123",
        adminEmail: admin.email,
      },
      null,
      2
    )
  );
};

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await closeDatabase();
  });
