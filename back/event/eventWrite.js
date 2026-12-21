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

class EventWriteError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function assertEventWritable(event, user) {
  if (!event) throw new EventWriteError(404, "Мероприятие не найдено");
  if (event.status === "closed" && user.user_role !== "ADMIN_ROLE") {
    throw new EventWriteError(409, "Мероприятие закрыто");
  }
}

function inWritableEvent(req, work) {
  return inTransaction(async connection => {
    // The event status cannot change until the write commits.
    const [[event]] = await connection.execute("SELECT status FROM eventalp WHERE id = ? FOR SHARE", [req.params.eventId]);
    assertEventWritable(event, req.user);
    return work(connection);
  });
}

function handleEventWriteError(error, req, res, next) {
  if (!(error instanceof EventWriteError)) return next(error);
  res.status(error.status).json({ success: false, message: error.message });
}

module.exports = { requireEventManager, inTransaction, inWritableEvent, assertEventWritable, EventWriteError, handleEventWriteError };
