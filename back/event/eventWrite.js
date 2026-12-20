const pool = require("../mysql");

async function requireEventManager(req, res, next) {
  const { eventId } = req.params;
  if (!/^[1-9]\d*$/.test(eventId)) return res.sendStatus(400);
  const { user_role, user_member_id } = req.user;
  const isAdmin = user_role === "ADMIN_ROLE";
  if (!isAdmin && !user_member_id) return res.sendStatus(403);

  const [events] = await pool.promise().query(
    "SELECT id FROM eventalp WHERE id = ? AND (? = 1 OR event_st = ?)",
    [eventId, Number(isAdmin), user_member_id ?? null]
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
