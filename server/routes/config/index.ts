// config.ts
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

export default {
  env: process.env.NODE_ENV,
  port: process.env.PORT,
  database_url: process.env.DATABASE_URL,
  default_user_pass: process.env.DEFAULT_USER_PASS,
  access_token: process.env.JWT_SECRET,
  refresh_token: process.env.REFRESH_SECRET,

  // SSLCommerz configuration
  sslcommerz: {
    store_id: process.env.SSLCOMMERZ_STORE_ID,
    store_password: process.env.SSLCOMMERZ_STORE_PASSWORD,
    payment_url: process.env.SSLCOMMERZ_PAYMENT_URL,
    validation_url: process.env.SSLCOMMERZ_VALIDATION_URL,
    sandbox: process.env.SSLCOMMERZ_SANDBOX === "true",
    is_live: false,
  },

  // Server URLs
  server_url: process.env.SERVER_URL,
  client_url: process.env.CLIENT_URL,
};
