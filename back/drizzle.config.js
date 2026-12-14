require('dotenv').config();
const { defineConfig } = require('drizzle-kit');

module.exports = defineConfig({
  dialect: 'mysql',
  out: './drizzle',
  dbCredentials: {
    host: process.env.MTC_DB_HOST,
    port: Number(process.env.MTC_DB_PORT ?? 3306),
    user: process.env.MTC_DB_USER,
    password: process.env.MTC_DB_PASSWORD,
    database: 'mtc_db',
  },
});
