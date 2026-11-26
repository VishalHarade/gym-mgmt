import { PrismaClient } from "../generated/prisma";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";

// Parse connection URL
const dbUrl = process.env.DATABASE_URL || "mysql://root:root@localhost:3306/gym_mgmt";

// Standard mysql connection string format: mysql://user:password@host:port/database
const match = dbUrl.match(/mysql:\/\/([^:]+)(?::([^@]+))?@([^:/]+)(?::(\d+))?\/([^?]+)/);

let adapterConfig = {
  host: "localhost",
  port: 3306,
  user: "root",
  password: "",
  database: "gym_mgmt",
};

if (match) {
  adapterConfig = {
    user: match[1],
    password: match[2] || "",
    host: match[3],
    port: match[4] ? parseInt(match[4], 10) : 3306,
    database: match[5],
  };
}

const adapter = new PrismaMariaDb({
  ...adapterConfig,
  connectionLimit: 5,
});

const PRISMA_CLIENT_SCHEMA_VERSION = "face-verification-consent-v1";
const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  prismaSchemaVersion?: string;
};
const cachedPrisma =
  globalForPrisma.prismaSchemaVersion === PRISMA_CLIENT_SCHEMA_VERSION
    ? globalForPrisma.prisma
    : undefined;

export const prisma =
  (cachedPrisma && "membershipPlan" in cachedPrisma ? cachedPrisma : null) ||
  new PrismaClient({
    adapter,
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
  globalForPrisma.prismaSchemaVersion = PRISMA_CLIENT_SCHEMA_VERSION;
}
