// Load the MySQL pool connection
const pool = require("../mysql");
const getDatesInRange = require("../getDatesInRange");
const { requireEventManager, inTransaction } = require("./eventWrite");

// Route the app
const eventManagementStuffRouter = (app, passport) => {
  app.get(
    "/eventList/:eventId/eventManagementStuff/",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { eventId } = req.params;
      pool.query(
        `SELECT e_m_s.*, m_ob.fio as ob_fio, m_st.fio as st_fio, m_d.fio as doctor_fio
                FROM event_management_staff e_m_s 
                LEFT JOIN member m_ob on e_m_s.ob = m_ob.id
                LEFT JOIN member m_st on e_m_s.st = m_st.id 
                LEFT JOIN member m_d on e_m_s.doctor = m_d.id 
                WHERE event = ?`,
        [eventId],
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

  app.post(
    "/eventList/:eventId/eventManagementStuff/:date",
    passport.authenticate("jwt", { session: false }),
    requireEventManager,
    (req, res) => {
      const { date, eventId } = req.params;
      const { ob, st, doctor } = req.body;
      pool.query(
        `UPDATE event_management_staff SET 
            ob=?,
            st=?,
            doctor=?
            WHERE date = ? AND event = ?`,
        [ob || null, st || null, doctor || null, date, eventId],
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
    "/eventList/:eventId/eventManagementStuffFromEvent",
    passport.authenticate("jwt", { session: false }),
    requireEventManager,
    (req, res) => {
      const { eventId } = req.params;
      pool.query(
        "SELECT event_start, event_finish, event_st, event_ob, event_doctor FROM eventalp WHERE id = ?",
        [eventId],
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          if (!result.length) return res.sendStatus(404);
          const {
            event_start,
            event_finish,
            event_st,
            event_ob,
            event_doctor,
          } = result[0];
          const eventDateStart = new Date(event_start);
          const eventDateFinish = new Date(event_finish);
          const dates = getDatesInRange(eventDateStart, eventDateFinish);
          const assignments = dates.map(date => [eventId, event_st, event_ob, event_doctor, date]);
          if (!assignments.length) return res.json({ success: true });
          pool.query(
            `INSERT INTO event_management_staff (event, st, ob, doctor, date)
             VALUES ? ON DUPLICATE KEY UPDATE st = ?, ob = ?, doctor = ?`,
            [assignments, event_st, event_ob, event_doctor],
            (error, result) => {
              if (error) {
                console.log(error);
                res.status(500).json({ success: false, message: error });
                return;
              }
              res.json({ success: true });
            }
          );
        }
      );
    }
  );

  for (const [role, eventColumn] of [
    ["st", "event_st"],
    ["ob", "event_ob"],
    ["doctor", "event_doctor"],
  ]) {
    app.put(
      `/eventList/:eventId/eventManagementStuffFromEvent/${role}`,
      passport.authenticate("jwt", { session: false }),
      requireEventManager,
      async (req, res) => {
        const { eventId } = req.params;
        const memberId = Number(req.body?.[role]);
        if (!Number.isSafeInteger(memberId) || memberId <= 0) return res.sendStatus(400);

        const updated = await inTransaction(async (connection) => {
          const [[event]] = await connection.query(
            "SELECT event_start, event_finish FROM eventalp WHERE id = ? FOR UPDATE",
            [eventId]
          );
          if (!event) return false;

          const dates = getDatesInRange(new Date(event.event_start), new Date(event.event_finish));
          const assignments = dates.map(date => [eventId, memberId, date]);
          if (assignments.length) {
            await connection.query(
              "INSERT INTO event_management_staff (event, ??, date) VALUES ? ON DUPLICATE KEY UPDATE ?? = ?",
              [role, assignments, role, memberId]
            );
          }
          await connection.query("UPDATE eventalp SET ?? = ? WHERE id = ?", [eventColumn, memberId, eventId]);
          return true;
        });

        if (!updated) return res.sendStatus(404);
        res.json({ success: true });
      }
    );
  }
};
// Export the router
module.exports = eventManagementStuffRouter;
