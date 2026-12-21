const { and, asc, desc, eq, getTableColumns, inArray, not, sql } = require("drizzle-orm");
const db = require("./db");
const { eventApplication: applications } = require("./schemas/eventApplicationSchema");
const { eventalp } = require("./schemas/eventalpSchema");
const { eventmemb } = require("./schemas/eventmembSchema");
const { member } = require("./schemas/memberSchema");
const { eventHeadCoach } = require("./event/headCoach");
const { assertEventWritable, EventWriteError } = require("./event/eventWrite");

const applicationAccepted = sql`(coalesce(${applications.accepted}, 0) <> 0)`;
const departmentLimits = new Map([["СО", 10], ["НП", 6], ["УТ", 5], ["СС", 5], ["СМ", 5]]);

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
  if (!isDate(date_start) || !isDate(date_finish) || date_start > date_finish || !department_type) return null;
  return { date_start, date_finish, department_type };
}

/** @returns {ApplicationError} */
function failure(message) {
  return { success: false, message };
}

/**
 * @typedef {{ params: { id?: string, eventId?: string }, user: { user_role: string, user_member_id?: number }, body?: unknown }} ApplicationRequest
 * @typedef {{ status: (code: number) => ApplicationResponse, json: (body: ApplicationList | WriteResult | ApplicationError) => void }} ApplicationResponse
 */

/** @param {(req: ApplicationRequest, res: ApplicationResponse) => Promise<void>} handler */
function handle(handler) {
  return async (req, res) => {
    try {
      await handler(req, res);
    } catch (error) {
      if (error instanceof EventWriteError) return res.status(error.status).json(failure(error.message));
      console.error(error);
      res.status(500).json(failure("Database query failed"));
    }
  };
}

/** @param {ApplicationResponse} res @param {WriteResult} result */
function sendWrite(res, result) {
  res.json(result);
}

/** @param {ApplicationRequest["user"]} user */
function coachScope(user) {
  if (user.user_role === "ADMIN_ROLE") return undefined;
  const memberId = parseId(user.user_member_id);
  return memberId ? eventHeadCoach("eventalp", memberId) : sql`false`;
}

/** @param {ApplicationRequest} req */
function applicationScope(req) {
  const coach = coachScope(req.user);
  const eventId = parseId(req.params.eventId);
  return and(
    eventId ? eq(applications.event, eventId) : undefined,
    coach && inArray(applications.event, db.select({ id: eventalp.id }).from(eventalp).where(coach))
  );
}

async function assignApplicationDepartment(tx, application, participationId, department) {
  const { depart_tip: type, depart_dates: start, depart_datef: finish } = department;
  const limit = departmentLimits.get(type);
  if (!limit || !isDate(start) || !isDate(finish) || start > finish ||
      start < application.date_start || finish > application.date_finish) return;

  const [[fullDay]] = await tx.execute(sql`
    SELECT assignment.membd_date
    FROM member_in_depart assignment
    JOIN eventmemb participant ON participant.id = assignment.membd_memb
    WHERE assignment.membd_dep = ${department.id}
      AND assignment.membd_date BETWEEN ${start} AND ${finish}
      AND participant.eventmemb_memb <> ${application.member}
    GROUP BY assignment.membd_date
    HAVING COUNT(DISTINCT participant.eventmemb_memb) >= ${limit}
    LIMIT 1
  `);
  if (fullDay) return;

  const [assignments] = await tx.execute(sql`
    SELECT membd_date, membd_dep FROM member_in_depart
    WHERE membd_memb = ${participationId} AND membd_date BETWEEN ${start} AND ${finish}
    FOR UPDATE
  `);
  if (assignments.some(assignment => assignment.membd_dep !== department.id)) return;

  const assignedDates = new Set(assignments.map(assignment => assignment.membd_date));
  const values = [];
  const lastDay = new Date(finish);
  for (const day = new Date(start); day <= lastDay; day.setUTCDate(day.getUTCDate() + 1)) {
    const date = day.toISOString().slice(0, 10);
    if (!assignedDates.has(date)) values.push(sql`(${participationId}, ${date}, ${department.id})`);
  }
  if (values.length) {
    await tx.execute(sql`
      INSERT INTO member_in_depart (membd_memb, membd_date, membd_dep)
      VALUES ${sql.join(values, sql`, `)}
    `);
  }
}

module.exports = function applicationRouter(app, passport) {
  const auth = passport.authenticate("jwt", { session: false });
  const byEvent = "/eventList/:eventId/eventApplication";

  app.get(["/applicationList/", byEvent], auth, handle(async (req, res) => {
    const eventId = parseId(req.params.eventId);
    if (req.params.eventId !== undefined && !eventId) return res.status(400).json(failure("Invalid event ID"));
    /** @satisfies {ApplicationList} */
    const rows = await db.select({
      ...getTableColumns(applications),
      event_name: eventalp.event_name,
      event_start: eventalp.event_start,
      event_finish: eventalp.event_finish,
      event_status: eventalp.status,
      fio: member.fio,
    }).from(applications)
      .leftJoin(eventalp, eq(eventalp.id, applications.event))
      .leftJoin(member, eq(member.id, applications.member))
      .where(and(coachScope(req.user), eventId ? eq(applications.event, eventId) : undefined))
      .orderBy(
        asc(applicationAccepted),
        desc(applications.created_date),
        desc(applications.id)
      );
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
    const result = await db.transaction(async tx => {
      const [allowedEvent] = await tx.select({ id: eventalp.id }).from(eventalp)
        .where(and(eq(eventalp.id, event), coachScope(req.user))).for("update");
      if (!allowedEvent) return null;
      const [created] = await tx.insert(applications).values({ event, ...values });
      return created;
    });
    if (!result) return res.status(404).json(failure("Event not found"));
    sendWrite(res, result);
  }));

  app.post(["/applicationList/:id", `${byEvent}/:id`], auth, handle(async (req, res) => {
    const id = parseId(req.params.id);
    const fields = parseEdit(req.body);
    if (!id || !fields || (req.params.eventId !== undefined && !parseId(req.params.eventId))) {
      return res.status(400).json(failure("Invalid application"));
    }
    const scope = and(eq(applications.id, id), applicationScope(req));
    const [result] = await db.update(applications)
      .set({
        department: sql`CASE WHEN ${applications.date_start} = ${fields.date_start}
          AND ${applications.date_finish} = ${fields.date_finish}
          AND ${applications.department_type} = ${fields.department_type}
          THEN ${applications.department} ELSE NULL END`,
        ...fields,
        updated_date: sql`CURRENT_TIMESTAMP`,
      })
      .where(and(scope, not(applicationAccepted)));
    if (!result.affectedRows) {
      const [row] = await db.select({ accepted: applications.accepted }).from(applications).where(scope);
      if (!row) return res.status(404).json(failure("Application not found"));
      if (row.accepted) return res.status(409).json(failure("Application already accepted"));
    }
    sendWrite(res, result);
  }));

  app.post("/applicationList/:id/accept", auth, handle(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id) return res.status(400).json(failure("Invalid application ID"));
    const result = await db.transaction(async tx => {
      const [row] = await tx.select({ ...getTableColumns(applications), status: eventalp.status }).from(applications)
        .innerJoin(eventalp, eq(eventalp.id, applications.event))
        .where(and(eq(applications.id, id), coachScope(req.user))).for("update");
      if (!row) return null;
      assertEventWritable(row, req.user);
      if (row.accepted) return { affectedRows: 0, insertId: 0 };

      // Serialize capacity checks for the same department before locking the participant.
      let department;
      if (row.department !== null) {
        [[department]] = await tx.execute(sql`
          SELECT id, depart_tip, depart_dates, depart_datef FROM depart
          WHERE id = ${row.department} AND depart_event = ${row.event}
          FOR UPDATE
        `);
      }

      const [participation] = await tx.insert(eventmemb).values({
        eventmemb_memb: row.member,
        eventmemb_even: row.event,
        eventmemb_dates: row.date_start,
        eventmemb_datef: row.date_finish,
      }).onDuplicateKeyUpdate({ set: {
        id: sql`LAST_INSERT_ID(${eventmemb.id})`,
        updated_date: sql`CURRENT_TIMESTAMP`,
      } });

      if (department) await assignApplicationDepartment(tx, row, participation.insertId, department);

      const [updated] = await tx.update(applications)
        .set({ accepted: 1, updated_date: sql`CURRENT_TIMESTAMP` })
        .where(eq(applications.id, id));
      return updated;
    }, { isolationLevel: "read committed" });
    if (!result) return res.status(404).json(failure("Application not found"));
    sendWrite(res, result);
  }));

  app.delete(["/applicationList/:id", `${byEvent}/:id`], auth, handle(async (req, res) => {
    const id = parseId(req.params.id);
    if (!id || (req.params.eventId !== undefined && !parseId(req.params.eventId))) {
      return res.status(400).json(failure("Invalid application ID"));
    }
    const [result] = await db.delete(applications).where(and(eq(applications.id, id), applicationScope(req)));
    if (!result.affectedRows) return res.status(404).json(failure("Application not found"));
    sendWrite(res, result);
  }));
};
