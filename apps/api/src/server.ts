import { getEnv } from './config/env.js';
import { prisma } from './config/prisma.js';
import { createApp } from './app.js';

const env = getEnv();
const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(`VONG ELECTRONICS API listening on port ${env.PORT} (${env.NODE_ENV})`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, closing VONG ELECTRONICS API...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => void shutdown('SIGINT'));
process.on('SIGTERM', () => void shutdown('SIGTERM'));
