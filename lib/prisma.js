const { Pool } = require("pg");
const { PrismaPg } = require("@prisma/adapter-pg");
const { PrismaClient } = require("@prisma/client");

const globalForDatabase = globalThis;

const pool =
  globalForDatabase.pgPool ||
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: Number(process.env.DATABASE_POOL_SIZE) || 10,
  });

const adapter =
  globalForDatabase.prismaAdapter || new PrismaPg(pool);

const prisma =
  globalForDatabase.prisma ||
  new PrismaClient({
    adapter,
    log: ["error", "warn"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForDatabase.pgPool = pool;
  globalForDatabase.prismaAdapter = adapter;
  globalForDatabase.prisma = prisma;
}

const closeDatabase = async () => {
  await prisma.$disconnect();
  await pool.end();
};

module.exports = {
  prisma,
  pool,
  closeDatabase,
};
