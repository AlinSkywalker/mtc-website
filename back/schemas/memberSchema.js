const { sql } = require("drizzle-orm");
const {
  boolean, customType, date, datetime, int, mysqlEnum, mysqlTable, text, tinyint, varchar,
} = require("drizzle-orm/mysql-core");

/** @type {typeof customType<{ data: Buffer, driverData: Buffer }>} */
const createBlob = customType;
const mediumblob = createBlob({ dataType: () => "mediumblob" });

const member = mysqlTable("member", {
  id: int().autoincrement().primaryKey(),
  fio: varchar({ length: 100 }).notNull(),
  gender: mysqlEnum(["М", "Ж"]).default("М").notNull(),
  date_birth: date({ mode: "string" }),
  memb_city: int(),
  tel_1: varchar({ length: 15 }),
  tel_2: varchar({ length: 15 }),
  memb_email: varchar({ length: 100 }),
  size_cloth: mysqlEnum([
    "40", "42", "44", "46", "48", "50", "52", "54", "56", "58", "60", "62", "?",
  ]).default("?"),
  size_shoe: mysqlEnum([
    "32", "33", "34", "35", "36", "37", "38", "39", "40", "41",
    "42", "43", "44", "45", "46", "47", "48", "49", "50", "?",
  ]).default("?"),
  user_id: int(),
  created_date: datetime({ mode: "string" }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  updated_date: datetime({ mode: "string" }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  memb: tinyint().default(0),
  emergency_contact: varchar({ length: 100 }),
  about_me: text(),
  last_payment_date: date({ mode: "string" }),
  photo_preview: mediumblob(),
  share_activity: boolean().default(false).notNull(),
});

module.exports = { member };
