const { drizzle } = require('drizzle-orm/mysql2');
const pool = require('./mysql');

module.exports = drizzle({ client: pool.promise() });
