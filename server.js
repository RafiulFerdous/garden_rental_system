const http = require("http");
const env = require("./src/config/env");
const app = require("./src/app");
const { closeDatabase } = require("./lib/prisma");

const server = http.createServer(app);

server.on("error", (error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});

server.listen(env.port, env.host, () => {
  console.log(`Server running on http://${env.host}:${env.port}`);
  console.log(`Local URL: http://localhost:${env.port}`);
});

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down gracefully...`);
  server.close(async () => {
    await closeDatabase();
    process.exit(0);
  });
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
