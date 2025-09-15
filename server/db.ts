import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-serverless';
import ws from "ws";
import * as schema from "@shared/schema";

// Configure WebSocket constructor for Neon with fallback
try {
  neonConfig.webSocketConstructor = ws;
  // Use HTTP fetch instead of WebSocket for better compatibility
  neonConfig.poolQueryViaFetch = true;
  neonConfig.fetchConnectionCache = true;
} catch (error) {
  console.warn('[DB] WebSocket configuration failed, using HTTP fallback:', error.message);
}

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Create pool with simplified settings for better stability
export const pool = new Pool({ 
  connectionString: process.env.DATABASE_URL,
  max: 1, // Single connection to prevent issues
  idleTimeoutMillis: 60000, // 1 minute
  connectionTimeoutMillis: 10000, // 10 seconds
});

// Add error handling for pool connection
pool.on('error', (err) => {
  console.error('[DB] Database pool error:', err);
});

export const db = drizzle({ client: pool, schema });