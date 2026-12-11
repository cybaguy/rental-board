import { defineConfig } from '@prisma/prisma7/config';

// Load .env only for local development
if (process.env.NODE_ENV !== 'production') {
  require('dotenv').config();
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: process.env.DATABASE_URL!,
  },
});