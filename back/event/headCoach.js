const { sql } = require("drizzle-orm");
const { MySqlDialect } = require("drizzle-orm/mysql-core");

const dialect = new MySqlDialect();

function eventHeadCoach(eventAlias, member) {
  const event = sql.identifier(eventAlias);
  return sql`(${event}.event_st = ${member} OR EXISTS (
    SELECT 1 FROM event_management_staff staff
    WHERE staff.event = ${event}.id AND staff.st = ${member} AND staff.date IS NOT NULL
  ))`;
}

function eventHeadCoachQuery(eventAlias, member) {
  return dialect.sqlToQuery(eventHeadCoach(eventAlias, member));
}

module.exports = { eventHeadCoach, eventHeadCoachQuery };
