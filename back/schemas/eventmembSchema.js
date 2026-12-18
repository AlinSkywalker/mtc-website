const { sql } = require("drizzle-orm");
const { date, datetime, int, mysqlEnum, mysqlTable, tinyint, unique, varchar } = require("drizzle-orm/mysql-core");
const { member } = require("./memberSchema");
const { eventalp } = require("./eventalpSchema");

const eventmemb = mysqlTable("eventmemb", {
  id: int().autoincrement().primaryKey(),
  eventmemb_even: int().notNull().references(() => eventalp.id, { onDelete: "cascade", onUpdate: "cascade" }),
  eventmemb_memb: int().notNull().references(() => member.id, { onDelete: "cascade", onUpdate: "cascade" }),
  eventmemb_nstrah: tinyint().default(0).notNull(),
  eventmemb_nmed: tinyint().default(0).notNull(),
  created_date: datetime({ mode: 'string' }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  updated_date: datetime({ mode: 'string' }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  eventmemb_dates: date({ mode: 'string' }).notNull(),
  eventmemb_datef: date({ mode: 'string' }).notNull(),
  eventmemb_gen: tinyint().default(0).notNull(),
  eventmemb_pred: int(),
  eventmemb_opl: tinyint().default(0).notNull(),
  eventmemb_role: mysqlEnum(['Участник', 'Инструктор', 'Стажёр', 'Спортсмен', 'Турист']).default('Участник').notNull(),
  strah_file_path: varchar({ length: 300 }),
  med_file_path: varchar({ length: 300 }),
  strah_file_name: varchar({ length: 300 }),
  med_file_name: varchar({ length: 300 }),
}, (table) => [
  unique("eventmemb_unique_1").on(
    table.eventmemb_even, table.eventmemb_memb, table.eventmemb_dates, table.eventmemb_datef
  ),
]);

module.exports = { eventmemb };
