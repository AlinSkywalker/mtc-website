const sendTelegramMessage = require("../telegram");
const { inTransaction } = require("./eventWrite");

const eventApplicationRouter = (app, passport) => {
  app.put('/eventList/:eventId/eventApplication/', passport.authenticate('jwt', { session: false }), async (req, res) => {
    const eventId = Number(req.params.eventId);
    const { member, department = null } = req.body ?? {};
    let { date_start, date_finish, department_type } = req.body ?? {};
    const memberId = Number(req.user.user_member_id);
    if (!Number.isInteger(memberId) || memberId <= 0 || Number(member) !== memberId) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    if (!Number.isSafeInteger(eventId) || eventId <= 0 ||
        (department !== null && (!Number.isSafeInteger(department) || department <= 0))) {
      return res.status(400).json({ success: false, message: 'Invalid event or department ID' });
    }

    try {
      const saved = await inTransaction(async connection => {
        const [[event]] = await connection.query("SELECT event_name FROM eventalp WHERE id = ? FOR SHARE", [eventId]);
        if (!event) return null;
        if (department !== null) {
          const [[selected]] = await connection.query(
            `SELECT depart_dates, depart_datef, depart_tip FROM depart
             WHERE id = ? AND depart_event = ? AND depart_tip <> 'ХЗ' FOR SHARE`,
            [department, eventId]
          );
          if (!selected) return null;
          ({ depart_dates: date_start, depart_datef: date_finish, depart_tip: department_type } = selected);
        }

        const [result] = await connection.query(
          `INSERT INTO event_application (event, member, date_start, date_finish, department_type, department)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [eventId, memberId, date_start, date_finish, department_type, department]
        );
        const [[{ fio }]] = await connection.query("SELECT fio FROM member WHERE id = ?", [memberId]);
        return { result, event_name: event.event_name, fio };
      });
      if (!saved) return res.status(404).json({ success: false, message: 'Event or department not found' });

      const messageText = `Получена новая заявка от <b>${saved.fio}</b> на мероприятие <b>${saved.event_name}</b>
<b>Отделение:</b> ${department_type}
<b>Дата заезда:</b> ${date_start}
<b>Дата отьезда:</b> ${date_finish}`;
      sendTelegramMessage(messageText, '1663445325');
      sendTelegramMessage(messageText, '5004682600');
      res.send(saved.result);
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, message: 'Database query failed' });
    }
  });
};

module.exports = eventApplicationRouter;
