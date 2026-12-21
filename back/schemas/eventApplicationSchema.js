const { sql } = require("drizzle-orm");
const { date, datetime, int, mysqlEnum, mysqlTable, tinyint } = require("drizzle-orm/mysql-core");
const { member } = require("./memberSchema");
const { eventalp } = require("./eventalpSchema");

const eventApplication = mysqlTable("event_application", {
  id: int().autoincrement().primaryKey(),
  event: int().notNull().references(() => eventalp.id),
  member: int().notNull().references(() => member.id),
  created_date: datetime({ mode: 'string' }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  updated_date: datetime({ mode: 'string' }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  department: int(), // Update the selection before changes to the dates and type.
  date_start: date({ mode: 'string' }).notNull(),
  date_finish: date({ mode: 'string' }).notNull(),
  department_type: mysqlEnum(['СО', 'НП', 'УТ', 'СС', 'СМ']).notNull(),
  accepted: tinyint().default(0),
});

module.exports = { eventApplication };
