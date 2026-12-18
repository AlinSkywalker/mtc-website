const { datetime, int, mysqlTable, varchar } = require("drizzle-orm/mysql-core");
const { member } = require("./memberSchema");

const boardMembers = mysqlTable("board_members", {
  id: int().autoincrement().primaryKey(),
  member_id: int().notNull().references(() => member.id),
  position: varchar({ length: 256 }),
  created_date: datetime({ mode: "string" }),
  updated_date: datetime({ mode: "string" }),
});

module.exports = { boardMembers };
