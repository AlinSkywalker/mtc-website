const { customType, datetime, int, mysqlTable, varchar } = require("drizzle-orm/mysql-core");

const mediumblob = customType({ dataType: () => "mediumblob" });

const regionalOffices = mysqlTable("regional_offices", {
  id: int().notNull(),
  director_member_id: int(),
  region: int(),
  created_date: datetime({ mode: "string" }),
  updated_date: datetime({ mode: "string" }),
});

const member = mysqlTable("member", {
  id: int().notNull(),
  fio: varchar({ length: 100 }).notNull(),
  tel_1: varchar({ length: 15 }),
  memb_email: varchar({ length: 100 }),
  photo_preview: mediumblob(),
});

const subekt = mysqlTable("subekt", {
  id: int().notNull(),
  sub_name: varchar({ length: 100 }).notNull(),
});

module.exports = { regionalOffices, member, subekt };
