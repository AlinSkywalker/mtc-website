const { sql } = require("drizzle-orm");
const { date, datetime, int, mysqlEnum, mysqlTable, text, varchar } = require("drizzle-orm/mysql-core");
const { member } = require("./memberSchema");

const eventalp = mysqlTable("eventalp", {
  id: int().autoincrement().primaryKey(),
  event_name: varchar({ length: 100 }).notNull(),
  status: mysqlEnum(['open', 'closed']).default('open').notNull(),
  event_start: date({ mode: 'string' }).notNull(),
  event_finish: date({ mode: 'string' }).notNull(),
  event_st: int().notNull().references(() => member.id),
  event_ob: int().notNull().references(() => member.id),
  event_desc: text(),
  created_date: datetime({ mode: 'string' }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  updated_date: datetime({ mode: 'string' }).default(sql`(CURRENT_TIMESTAMP)`).notNull(),
  price: int(),
  event_organizer: int().references(() => member.id, { onDelete: "restrict" }),
  event_type: mysqlEnum(['Восхождения', 'ТрИТОнн', 'Скалы', 'Лёд', 'Спасработы', 'Лавинка', 'ОФП']),
  event_doctor: int().references(() => member.id),
  price_sport: int().default(0),
  price_tourist: int().default(0),
  event_full_desc: text(),
  price_desc: text(),
  price_sport_desc: text(),
  price_tourist_desc: text(),
  background_color: varchar({ length: 100 }),
  sport_prepayment: int(),
});

module.exports = { eventalp };
