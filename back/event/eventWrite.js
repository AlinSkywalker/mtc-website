const pool = require("../mysql");
const { eventHeadCoachQuery } = require("./headCoach");

async function requireEventManager(req, res, next) {
  const { eventId } = req.params;
  if (!/^[1-9]\d*$/.test(eventId)) return res.sendStatus(400);
  const { user_role, user_member_id } = req.user;
  const isAdmin = user_role === "ADMIN_ROLE";
  if (!isAdmin && !user_member_id) return res.sendStatus(403);

  const headCoach = eventHeadCoachQuery("e", user_member_id ?? null);
  const [events] = await pool.promise().query(
    `SELECT e.id FROM eventalp e WHERE e.id = ? AND (? = 1 OR ${headCoach.sql})`,
    [eventId, Number(isAdmin), ...headCoach.params]
  );
  if (!events.length) return res.sendStatus(403);
  next();
}

async function inTransaction(work) {
  const connection = await pool.promise().getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = { requireEventManager, inTransaction };
