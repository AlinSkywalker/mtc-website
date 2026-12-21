// Load the MySQL pool connection
const pool = require("../mysql");
const fs = require("node:fs/promises");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { requireEventManager, inWritableEvent } = require("./eventWrite");

const uploadDirectory = (eventId) => `uploads_mtc/event/${eventId}/members`;

async function storeMemberUploads(req, fio, uploads) {
  for (const [field, label] of [["strah_file", "страховка"], ["med_file", "справка"]]) {
    const file = req.files?.[field];
    if (!file) continue;
    if (Array.isArray(file)) throw new Error("Expected one file per field");
    const directory = uploadDirectory(req.params.eventId);
    const extension = path.extname(file.name);
    const safeExtension = /^\.[a-z0-9]{1,10}$/i.test(extension) ? extension : "";
    const diskPath = `${directory}/${randomUUID()}${safeExtension}`;
    const name = `${fio || ""} ${label} ${path.basename(file.name, extension)}`.trim();
    uploads[field] = { path: diskPath, name: `${name.slice(0, 300 - safeExtension.length)}${safeExtension}` };
    await file.mv(diskPath);
  }
}

async function removeMemberFile(eventId, file) {
  if (!file || path.dirname(file) !== uploadDirectory(eventId)) return;
  try {
    await fs.unlink(file);
  } catch (error) {
    if (error.code !== "ENOENT") console.error(error);
  }
}

function readMemberForm(req, res, next) {
  try {
    req.memberForm = JSON.parse(req.body.data);
    if (!req.memberForm || typeof req.memberForm !== "object" || Array.isArray(req.memberForm)) {
      return res.sendStatus(400);
    }
  } catch {
    return res.sendStatus(400);
  }
  next();
}

// Route the app
const eventMemberRouter = (app, passport) => {
  app.get(
    "/eventList/:eventId/memberCandidates",
    passport.authenticate("jwt", { session: false }),
    requireEventManager,
    async (req, res) => {
      const [people] = await pool.promise().query(
        `SELECT m.id, m.fio, ma.alprazr, ma.skali, ma.ledu
         FROM member m JOIN membalp ma ON ma.id = m.id
         WHERE ? = 0 OR (
           SELECT category.ball FROM member_sport_category category
           WHERE category.type = 'Инструктор' AND category.member = m.id
           ORDER BY category.date_completion DESC LIMIT 1
         ) IS NOT NULL
         ORDER BY m.fio ASC`,
        [Number(req.query.instructorsOnly === "1")]
      );
      res.json(people);
    }
  );

  app.get(
    "/eventList/:eventId/member/",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const eventId = req.params.eventId;
      pool.query(
        `SELECT e_m.*, m.fio, m.gender, m.tel_1, m.memb_email, m.size_cloth, m.size_shoe, m.id as member_id, c.name_city, 
                    COUNT(m_i_d.id) as days_with_dept, e.price, m_s_c.ball 
                FROM eventmemb e_m
                LEFT JOIN member m on m.id=e_m.eventmemb_memb 
                LEFT JOIN city c on m.memb_city=c.id
                LEFT JOIN member_in_depart m_i_d on m_i_d.membd_memb =e_m.id
                LEFT JOIN eventalp e on e.id=e_m.eventmemb_even
                LEFT JOIN member_sport_category m_s_c ON m_s_c.id=
                (SELECT id FROM member_sport_category t1 WHERE type='Разряд' and t1.member=e_m.eventmemb_memb ORDER BY date_completion DESC LIMIT 1)
                WHERE eventmemb_even='${eventId}'
                GROUP BY e_m.id, m_s_c.ball 
                ORDER BY m.fio ASC`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          const fullResult = result.map((item) => {
            const memberDays =
              (new Date(item.eventmemb_datef) -
                new Date(item.eventmemb_dates)) /
              (1000 * 60 * 60 * 24) +
              1;
            const daysWithDept = item.days_with_dept;
            const allDaysWithDept = daysWithDept >= memberDays;
            const alerts = [];
            if (!allDaysWithDept) {
              alerts.push("У участника не указано отделение на некоторые дни");
            }
            if (
              item.eventmemb_pred < item.price &&
              item.eventmemb_role === "Участник"
            ) {
              alerts.push("У участника не полная оплата");
            }
            return { ...item, allDaysWithDept, alerts };
          });
          res.send(fullResult);
        }
      );
    }
  );

  app.get(
    "/eventList/:eventId/instructors/",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const eventId = req.params.eventId;
      pool.query(
        `SELECT e_m.*, m.fio, m.id as member_id
                FROM eventmemb e_m
                LEFT JOIN member m on m.id=e_m.eventmemb_memb 
                WHERE eventmemb_even=${eventId} AND e_m.eventmemb_role='Инструктор'
                ORDER BY m.fio ASC`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          res.send(result);
        }
      );
    }
  );

  app.put(
    "/eventList/:eventId/member/",
    passport.authenticate("jwt", { session: false }),
    requireEventManager,
    readMemberForm,
    async (req, res) => {
      const { eventId } = req.params;
      const data = req.memberForm;
      const uploads = {};
      let result;
      try {
        result = await inWritableEvent(req, async connection => {
          await storeMemberUploads(req, data.fio, uploads);
          const [created] = await connection.query(
            `INSERT INTO eventmemb
             (eventmemb_nstrah, eventmemb_nmed, eventmemb_memb, eventmemb_dates,
              eventmemb_datef, eventmemb_even, eventmemb_gen, eventmemb_pred,
              eventmemb_opl, eventmemb_role, strah_file_path, strah_file_name, med_file_path, med_file_name)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              data.eventmemb_nstrah, data.eventmemb_nmed, data.eventmemb_memb, data.eventmemb_dates,
              data.eventmemb_datef, eventId, data.eventmemb_gen, data.eventmemb_pred,
              data.eventmemb_opl || 0, data.eventmemb_role,
              uploads.strah_file?.path ?? "", uploads.strah_file?.name ?? "",
              uploads.med_file?.path ?? "", uploads.med_file?.name ?? "",
            ]
          );
          return created;
        });
      } catch (error) {
        await Promise.all(Object.values(uploads).map(({ path }) => removeMemberFile(eventId, path)));
        if (error.code === "ER_DUP_ENTRY") return res.sendStatus(409);
        throw error;
      }
      res.send(result);
    }
  );

  app.post(
    "/eventList/:eventId/member/:memberId",
    passport.authenticate("jwt", { session: false }),
    requireEventManager,
    readMemberForm,
    async (req, res) => {
      const { memberId, eventId } = req.params;
      if (!/^[1-9]\d*$/.test(memberId)) return res.sendStatus(400);
      const data = req.memberForm;
      const uploads = {};
      const replacedFiles = [];
      let result;
      try {
        result = await inWritableEvent(req, async (connection) => {
          const [[previous]] = await connection.query(
            "SELECT * FROM eventmemb WHERE id = ? AND eventmemb_even = ? FOR UPDATE",
            [memberId, eventId]
          );
          if (!previous) return null;
          await storeMemberUploads(req, data.fio, uploads);
          const fileValues = [];
          for (const field of ["strah_file", "med_file"]) {
            const oldPath = previous[`${field}_path`];
            const oldName = previous[`${field}_name`];
            const upload = uploads[field];
            const remove = data[`${field}_name`] === "";
            fileValues.push(upload?.path ?? (remove ? "" : oldPath));
            fileValues.push(upload?.name ?? (remove ? "" : oldName));
            if (upload || remove) replacedFiles.push(oldPath);
          }
          const [updated] = await connection.query(
            `UPDATE eventmemb SET eventmemb_nstrah = ?, eventmemb_nmed = ?, eventmemb_dates = ?,
             eventmemb_datef = ?, eventmemb_gen = ?, eventmemb_pred = ?, eventmemb_opl = ?,
             eventmemb_role = ?, strah_file_path = ?, strah_file_name = ?, med_file_path = ?,
             med_file_name = ?, updated_date = CURRENT_TIMESTAMP WHERE id = ? AND eventmemb_even = ?`,
            [
              data.eventmemb_nstrah, data.eventmemb_nmed, data.eventmemb_dates, data.eventmemb_datef,
              data.eventmemb_gen, data.eventmemb_pred, data.eventmemb_opl ?? previous.eventmemb_opl,
              data.eventmemb_role, ...fileValues, memberId, eventId,
            ]
          );
          if (data.eventmemb_dates !== previous.eventmemb_dates || data.eventmemb_datef !== previous.eventmemb_datef) {
            await connection.query(
              `DELETE FROM member_in_depart WHERE membd_memb = ? AND membd_date BETWEEN ? AND ?
               AND membd_date NOT BETWEEN ? AND ?`,
              [memberId, previous.eventmemb_dates, previous.eventmemb_datef, data.eventmemb_dates, data.eventmemb_datef]
            );
          }
          return updated;
        });
      } catch (error) {
        await Promise.all(Object.values(uploads).map(({ path }) => removeMemberFile(eventId, path)));
        if (error.code === "ER_DUP_ENTRY") return res.sendStatus(409);
        throw error;
      }
      if (!result) return res.sendStatus(404);
      await Promise.all(replacedFiles.map((file) => removeMemberFile(eventId, file)));
      res.send(result);
    }
  );
  app.delete(
    "/eventList/:eventId/member/:memberId",
    passport.authenticate("jwt", { session: false }),
    requireEventManager,
    async (req, res) => {
      const { eventId, memberId } = req.params;
      if (!/^[1-9]\d*$/.test(memberId)) return res.sendStatus(400);
      const [result] = await inWritableEvent(req, connection => connection.execute(
        "DELETE FROM eventmemb WHERE id = ? AND eventmemb_even = ?", [memberId, eventId]
      ));
      if (!result.affectedRows) return res.sendStatus(404);
      res.send(result);
    }
  );

  app.get(
    "/eventList/:eventId/members/files/:memberId",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { memberId } = req.params;
      const { filePathField, fileNameField } = req.query;
      pool.query(
        `SELECT * FROM eventmemb WHERE id=${memberId}`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          const filePath = result[0][filePathField]//.replaceAll('/', '\\')
          const fileName = result[0][fileNameField]
          const file = `${__dirname}/../${filePath}`;
          res.download(file, fileName);
        }
      );
    }
  );
};

// Export the router
module.exports = eventMemberRouter;
