const { desc, eq, getTableColumns, sql } = require("drizzle-orm");
const db = require("./db");
const { eventApplication: applications } = require("./schemas/eventApplicationSchema");
const { eventalp } = require("./schemas/eventalpSchema");
const { eventmemb } = require("./schemas/eventmembSchema");
const { member } = require("./schemas/memberSchema");

/** @typedef {import("../api/openapi").operations} Operations */
/** @typedef {Operations["listApplications"]["responses"][200]["content"]["application/json"]} ApplicationList */
/** @typedef {Operations["createApplication"]["requestBody"]["content"]["application/json"]} ApplicationCreate */
/** @typedef {Operations["updateApplication"]["requestBody"]["content"]["application/json"]} ApplicationEdit */
/** @typedef {Operations["updateApplication"]["responses"][200]["content"]["application/json"]} WriteResult */
/** @typedef {Operations["listApplications"]["responses"][500]["content"]["application/json"]} ApplicationError */

/** @param {unknown} value */
function parseId(value) {
  const id = typeof value === "string" && /^\d+$/.test(value) ? Number(value) : value;
  return typeof id === "number" && Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}

/** @param {unknown} value @returns {value is string} */
function isDate(value) {
  if (typeof value !== "string" || !/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

/** @param {unknown} body @returns {ApplicationEdit | null} */
function parseEdit(body) {
  if (!body || typeof body !== "object" || !("date_start" in body) ||
      !("date_finish" in body) || !("department_type" in body)) return null;
  const { date_start, date_finish } = body;
  const department_type = applications.department_type.enumValues.find(type => type === body.department_type);
  if (!isDate(date_start) || !isDate(date_finish) || !department_type) return null;
  return { date_start, date_finish, department_type };
}

/** @returns {ApplicationError} */
function failure(message) {
  return { success: false, message };
}

/**
 * @typedef {{ params: { id?: string }, body?: unknown }} ApplicationRequest
 * @typedef {{ status: (code: number) => ApplicationResponse, json: (body: ApplicationList | WriteResult | ApplicationError) => void }} ApplicationResponse
 */

/** @param {(req: ApplicationRequest, res: ApplicationResponse) => Promise<void>} handler */
function handle(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      console.error(error);
      res.status(500).json(failure("Database query failed"));
    }
  };
}

/** @param {ApplicationResponse} res @param {WriteResult} result */
function sendWrite(res, result) {
  res.json(result);
}

module.exports = function applicationRouter(app, passport) {
  const auth = passport.authenticate("jwt", { session: false });

  app.get("/applicationList/", auth, handle(async (req, res) => {
    /** @satisfies {ApplicationList} */
    const rows = await db.select({
      ...getTableColumns(applications),
      event_name: eventalp.event_name,
      event_start: eventalp.event_start,
      event_finish: eventalp.event_finish,
      fio: member.fio,
    }).from(applications)
      .leftJoin(eventalp, eq(eventalp.id, applications.event))
      .leftJoin(member, eq(member.id, applications.member))
      .orderBy(desc(applications.created_date));
    res.json(rows);
  }));

  app.put("/applicationList/", auth, handle(async (req, res) => {
    const fields = parseEdit(req.body);
    const { body } = req;
    if (!body || typeof body !== "object" || !("eventId" in body) || !("member" in body)) {
      return res.status(400).json(failure("Invalid application"));
    }
    const eventId = parseId(body.eventId);
    const memberId = parseId(body.member);
    if (!fields || !eventId || !memberId) return res.status(400).json(failure("Invalid application"));
    /** @satisfies {ApplicationCreate} */
    const input = { ...fields, eventId, member: memberId };
    const { eventId: event, ...values } = input;
    const [result] = await db.insert(applications).values({ event, ...values });
    sendWrite(res, result);
  }));

  app.post("/applicationList/:id", auth, handle(async (req, res) => {
    const id = parseId(req.params.id);
    const fields = parseEdit(req.body);
    if (!id || !fields) return res.status(400).json(failure("Invalid application"));
    const [result] = await db.update(applications)
      .set({ ...fields, updated_date: sql`CURRENT_TIMESTAMP` })
      .where(eq(applications.id, id));
    sendWrite(res, result);
  }));

  app.post("/applicationList/:id/accept", auth, handle(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json(failure("Invalid application ID"));
    const result = await db.transaction(async tx => {
      const [row] = await tx.select().from(applications).where(eq(applications.id, id)).for("update");
      if (!row) return null;

      await tx.insert(eventmemb).values({
        eventmemb_memb: row.member,
        eventmemb_even: row.event,
        eventmemb_dates: row.date_start,
        eventmemb_datef: row.date_finish,
      }).onDuplicateKeyUpdate({ set: { updated_date: sql`CURRENT_TIMESTAMP` } });

      const [updated] = await tx.update(applications)
        .set({ accepted: 1, updated_date: sql`CURRENT_TIMESTAMP` })
        .where(eq(applications.id, id));
      return updated;
    });
    if (!result) return res.status(404).json(failure("Application not found"));
    sendWrite(res, result);
  }));

  app.delete("/applicationList/:id", auth, handle(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json(failure("Invalid application ID"));
    const [result] = await db.delete(applications).where(eq(applications.id, id));
    sendWrite(res, result);
  }));
};
