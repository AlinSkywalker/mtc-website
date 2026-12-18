const { datetime, int, mysqlTable, varchar } = require("drizzle-orm/mysql-core");
const { member } = require("./memberSchema");

const regionalOffices = mysqlTable("regional_offices", {
  id: int().notNull(),
  director_member_id: int(),
  region: int(),
  created_date: datetime({ mode: "string" }),
  updated_date: datetime({ mode: "string" }),
});

const subekt = mysqlTable("subekt", {
  id: int().notNull(),
  sub_name: varchar({ length: 100 }).notNull(),
});

module.exports = { regionalOffices, member, subekt };
