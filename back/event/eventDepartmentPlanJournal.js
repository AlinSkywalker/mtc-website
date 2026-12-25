const pool = require("../mysql");
const { inTransaction, EventWriteError, assertEventWritable } = require("./eventWrite");

const standardTimes = ["09:00", "12:00", "15:00", "18:00"];
const eligiblePlan = "p.type NOT IN ('Заезд', 'Отъезд', 'Лекция', 'Практика')";
const timePattern = /^([01]\d|2[0-3]):[0-5]\d$/;

function validateDay(eventId, date) {
  if (!/^[1-9]\d*$/.test(eventId) || !/^[1-9]\d{3}-\d\d-\d\d$/.test(date) ||
      !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date) {
    throw new EventWriteError(400, "Некорректная дата или мероприятие");
  }
}

async function getAccess(db, req, date, writing) {
  const { eventId } = req.params;
  validateDay(eventId, date);
  // Serialize writes across plans of the same department, including changes to time columns.
  const [[event]] = await db.query(
    `SELECT status, event_st, event_ob FROM eventalp WHERE id = ? ${writing ? "FOR UPDATE" : ""}`,
    [eventId]
  );
  if (!event) throw new EventWriteError(404, "Мероприятие не найдено");
  if (writing) assertEventWritable(event, req.user);
  if (req.user.user_role === "ADMIN_ROLE") return true;
  if (event.status === "closed") return false;
  const member = Number(req.user.user_member_id);
  if (!member) return false;
  if ([event.event_st, event.event_ob].includes(member)) return true;
  const [staff] = await db.query(
    `SELECT st, ob FROM event_management_staff WHERE event = ? AND date = ? ${writing ? "FOR SHARE" : ""}`,
    [eventId, date]
  );
  return staff.some(row => row.st === member || row.ob === member);
}

async function readDay(db, req) {
  const { eventId, date } = req.params;
  const canEdit = await getAccess(db, req, date, false);
  const [plans] = await db.query(
    `SELECT d.id AS department, d.depart_name AS name, p.id, p.type, p.place,
            r.rout_name, r.rout_comp, m.mount_name
     FROM depart d JOIN depart_plan p ON p.department = d.id
     LEFT JOIN route r ON r.id = p.route LEFT JOIN mount m ON m.id = r.rout_mount
     WHERE d.depart_event = ? AND p.start = ? AND ${eligiblePlan}
     ORDER BY d.depart_name, d.id, p.id`, [eventId, date]
  );
  const departments = new Map();
  for (const plan of plans) {
    const { department, name, id, type, place, mount_name, rout_name, rout_comp } = plan;
    if (!departments.has(department)) departments.set(department, { id: department, name, plans: [] });
    const route = [mount_name, rout_name, rout_comp].filter(Boolean).join(", ");
    departments.get(department).plans.push({ id, label: route || [type, place].filter(Boolean).join(" · ") });
  }
  const [slots] = await db.query(
    "SELECT comm_time FROM event_communication_time WHERE event = ? AND DATE(comm_time) = ?", [eventId, date]
  );
  const [rows] = await db.query(
    `SELECT j.*, p.department AS dept_id FROM depart_plan_journal j
     JOIN depart_plan p ON p.id = j.plan JOIN depart d ON d.id = p.department
     WHERE d.depart_event = ? AND p.start = ? AND DATE(j.comm_time) = ? AND ${eligiblePlan}
     ORDER BY j.id`, [eventId, date, date]
  );
  // Older versions created an empty record per plan when adding a column.
  const entries = rows.filter(row => row.location_type || row.no_contact || row.direction ||
    row.place_fact || row.place_plan || row.comment);
  return { canEdit, departments: [...departments.values()], standardTimes,
    extraTimes: slots.map(slot => slot.comm_time.slice(11, 16)), entries };
}

function entryFields(body) {
  const { location_type, direction, route_section, no_contact, comment } = body;
  if (typeof no_contact !== "boolean" || typeof comment !== "string" || comment.length > 4000) {
    throw new EventWriteError(400, "Проверьте данные записи");
  }
  if (no_contact) return { no_contact: 1, location_type: null, place_fact: null,
    route_section: null, direction: null, comment };
  const bivouac = location_type === "Бивуак";
  const section = location_type === "Участок";
  const numberedSection = section && Number.isInteger(route_section) && route_section >= 1 && route_section <= 50;
  const place = typeof body.place_fact === "string" ? body.place_fact.trim() : "";
  const needsPlace = bivouac || (section && !numberedSection);
  if (!["Лагерь", "Бивуак", "Участок", "Подход"].includes(location_type) ||
      (needsPlace && (!place || place.length > 250)) ||
      (!["Подъем", "Спуск"].includes(direction) &&
        (direction !== null || section || location_type === "Подход"))) {
    throw new EventWriteError(400, "Укажите местоположение и направление");
  }
  return { no_contact: 0, location_type, place_fact: needsPlace ? place : null,
    route_section: numberedSection ? route_section : null, direction, comment };
}

async function writeDay(req, date, time, work) {
  if (typeof time !== "string" || !timePattern.test(time)) throw new EventWriteError(400, "Проверьте время");
  return inTransaction(async db => {
    if (!await getAccess(db, req, date, true)) throw new EventWriteError(403, "Нет прав на выбранную дату");
    const stamp = `${date} ${time}:00`;
    const key = [req.params.eventId, stamp];
    const [slots] = await db.query("SELECT event FROM event_communication_time WHERE event = ? AND comm_time = ?", key);
    const [entries] = await db.query(
      `SELECT j.id, j.revision, p.department FROM depart_plan_journal j
       JOIN depart_plan p ON p.id = j.plan JOIN depart d ON d.id = p.department
       WHERE d.depart_event = ? AND j.comm_time >= ? AND j.comm_time < DATE_ADD(?, INTERVAL 1 MINUTE)
       AND (j.location_type IS NOT NULL OR j.no_contact OR j.direction IS NOT NULL
         OR COALESCE(j.place_plan, '') <> '' OR COALESCE(j.place_fact, '') <> '' OR COALESCE(j.comment, '') <> '')
       FOR UPDATE`, [...key, stamp]
    );
    return work(db, { key, stamp, entries, exists: slots.length > 0 || standardTimes.includes(time) });
  });
}

function changeTime(req, time, remove) {
  return writeDay(req, req.params.date, time, async (db, { key, entries, exists }) => {
    if (remove) {
      if (standardTimes.includes(time) || entries.length) throw new EventWriteError(409, "Можно удалить только пустой дополнительный столбец");
      await db.query("DELETE FROM event_communication_time WHERE event = ? AND comm_time = ?", key);
    } else {
      if (exists) throw new EventWriteError(409, "Такое время уже есть");
      await db.query("INSERT INTO event_communication_time (event, comm_time) VALUES (?, ?)", key);
    }
  });
}

function saveEntry(req) {
  const { eventId, date } = req.params;
  const body = req.body ?? {};
  if (!Number.isInteger(body.plan) || body.plan < 1) throw new EventWriteError(400, "Выберите план");
  return writeDay(req, date, body.time, async (db, { stamp, entries, exists }) => {
    if (!exists) throw new EventWriteError(409, "Время связи удалено");
    const [[plan]] = await db.query(
      `SELECT p.department FROM depart_plan p JOIN depart d ON d.id = p.department
       WHERE d.depart_event = ? AND p.start = ? AND p.id = ? AND ${eligiblePlan} FOR SHARE`,
      [eventId, date, body.plan]
    );
    if (!plan) throw new EventWriteError(400, "План недоступен на эту дату");
    const fields = { ...entryFields(body), plan: body.plan, updated_by: req.user.user_id };
    const cell = entries.filter(entry => entry.department === plan.department);
    if (body.id != null) {
      if (!cell.some(entry => entry.id === body.id && entry.revision === body.revision)) {
        throw new EventWriteError(409, "Запись изменилась. Откройте её заново");
      }
      await db.query("UPDATE depart_plan_journal SET ?, updated_date = NOW(), revision = revision + 1 WHERE id = ?", [fields, body.id]);
    } else {
      if (cell.length) throw new EventWriteError(409, "Связь уже отмечена. Откройте запись заново");
      await db.query("INSERT INTO depart_plan_journal SET ?", { ...fields, comm_time: stamp });
    }
  });
}

// The original API identifies records by id and sends free-form location fields.
async function legacyWrite(req, remove = false) {
  const { eventId, id } = req.params;
  const body = req.body ?? {};
  let timestamp = body.comm_time;
  if (id) {
    const [[row]] = await pool.promise().query(
      "SELECT comm_time FROM depart_plan_journal WHERE id = ?", [id]
    );
    if (!row) throw new EventWriteError(404, "Запись не найдена");
    timestamp = row.comm_time;
  }
  const date = String(timestamp).slice(0, 10);
  const time = String(timestamp).slice(11, 16);
  return writeDay(req, date, time, async (db, { entries, stamp, exists }) => {
    const current = entries.find(entry => entry.id === Number(id));
    if (id && !current) throw new EventWriteError(404, "Запись не найдена");
    if (remove) {
      const [result] = await db.query("DELETE FROM depart_plan_journal WHERE id = ?", [id]);
      return result;
    }
    const { place_plan, direction, place_fact } = body;
    if ((!place_plan && !direction && !place_fact) ||
      [place_plan, place_fact].some(value => value != null && (typeof value !== "string" || value.length > 250)) ||
      (direction != null && !["Подъем", "Спуск", "Бивуак", "Пропуск"].includes(direction))) {
      throw new EventWriteError(400, "Проверьте данные записи");
    }
    const fields = { place_plan, direction, place_fact, updated_by: req.user.user_id };
    if (current) {
      const [result] = await db.query(
        "UPDATE depart_plan_journal SET ?, revision = revision + 1, updated_date = NOW() WHERE id = ?",
        [fields, id]
      );
      return result;
    }
    const department = Number(body.dept_id);
    const [[plan]] = await db.query(
      `SELECT p.id FROM depart_plan p JOIN depart d ON d.id = p.department
       WHERE d.depart_event = ? AND d.id = ? AND p.start = ? AND ${eligiblePlan}
       ORDER BY p.id LIMIT 1 FOR SHARE`, [eventId, department, date]
    );
    if (!plan) throw new EventWriteError(400, "План не найден");
    if (entries.some(row => row.department === department)) throw new EventWriteError(409, "Связь уже отмечена");
    if (!exists) await db.query("INSERT INTO event_communication_time (event, comm_time) VALUES (?, ?)", [eventId, stamp]);
    const [result] = await db.query("INSERT INTO depart_plan_journal SET ?", { ...fields, plan: plan.id, comm_time: stamp });
    return result;
  });
}

module.exports = (app, passport) => {
  const auth = passport.authenticate("jwt", { session: false });
  const legacy = "/eventList/:eventId/departments/planJournal";
  app.put(legacy, auth, async (req, res) => res.json(await legacyWrite(req)));
  app.post(legacy + "/:id", auth, async (req, res) => res.json(await legacyWrite(req)));
  app.delete(legacy + "/:id", auth, async (req, res) => res.json(await legacyWrite(req, true)));
  const base = "/eventList/:eventId/departments/allDepartmentPlanJournal/:date";
  app.get(base, auth, async (req, res) => {
    const day = await inTransaction(db => readDay(db, req));
    if (req.query.view === "day") return res.json(day);
    const grouped = {};
    for (const row of day.entries) {
      grouped[row.comm_time] ??= {};
      grouped[row.comm_time][row.dept_id] = { ...row, plan_id: row.plan };
    }
    res.json(grouped);
  });
  app.post(base + "/addPlanJournalTime", auth, async (req, res) => {
    const time = req.body?.time ?? String(req.body?.dateTime).slice(11, 16);
    await changeTime(req, time, false);
    res.sendStatus(204);
  });
  app.delete(base + "/times/:time", auth, async (req, res) => {
    await changeTime(req, req.params.time, true);
    res.sendStatus(204);
  });
  app.put(base + "/entries", auth, async (req, res) => {
    await saveEntry(req);
    res.sendStatus(204);
  });
  app.delete(base + "/entries/:id", auth, async (req, res) => {
    await writeDay(req, req.params.date, req.query.time, async (db, { entries }) => {
      const id = Number(req.params.id);
      if (!entries.some(entry => entry.id === id && entry.revision === Number(req.query.revision))) {
        throw new EventWriteError(409, "Запись изменилась. Откройте её заново");
      }
      await db.query("DELETE FROM depart_plan_journal WHERE id = ?", [id]);
    });
    res.sendStatus(204);
  });
};
