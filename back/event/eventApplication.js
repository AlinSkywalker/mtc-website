// Load the MySQL pool connection
const pool = require("../mysql")
const sendTelegramMessage = require("../telegram");

// Route the app
const eventApplicationRouter = (app, passport) => {
  app.put('/eventList/:eventId/eventApplication/', passport.authenticate('jwt', { session: false }), (req, res) => {
    const { eventId } = req.params;
    const { member, date_start, date_finish, department_type } = req.body ?? {};
    const memberId = Number(req.user.user_member_id);
    if (!Number.isInteger(memberId) || memberId <= 0 || Number(member) !== memberId) {
      return res.status(403).json({ success: false, message: 'Forbidden' });
    }
    pool.query(`INSERT INTO event_application (event, member, date_start, date_finish, department_type)
      VALUES (?, ?, ?, ?, ?)`, [eventId, memberId, date_start, date_finish, department_type], (error, result) => {
      if (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error });
        return
      }
      pool.query("SELECT event_name FROM eventalp WHERE id = ?", [eventId], (error, event_result) => {
        if (error) {
          console.log(error);
          res.status(500).json({ success: false, message: error });
          return
        }
        pool.query("SELECT fio FROM member WHERE id = ?", [memberId], (error, member_result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return
          }
          const memberData = member_result[0]
          const eventData = event_result[0]
          const messageText = `Получена новая заявка от <b>${memberData.fio}</b> на мероприятие <b>${eventData.event_name}</b>
<b>Отделение:</b> ${department_type}
<b>Дата заезда:</b> ${date_start}
<b>Дата отьезда:</b> ${date_finish}`
          sendTelegramMessage(messageText, '1663445325')
          sendTelegramMessage(messageText, '5004682600')
          res.send(result);
        });
      });

    });
  })
}

// Export the router
module.exports = eventApplicationRouter;
