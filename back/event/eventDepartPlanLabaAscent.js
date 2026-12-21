const requirePlanAccess = require("./requirePlanAccess");
const { inOpenEvent } = require("./eventWrite");
// Load the MySQL pool connection
const pool = require("../mysql")

// Route the app
const eventDepartPlanLabaAscentRouter = (app, passport) => {
  app.get('/eventList/:eventId/department/:departmentId/plan/:planId/labaAscents', passport.authenticate('jwt', { session: false }), (req, res) => {
    const { planId } = req.params;
    pool.query(`SELECT * FROM laba_route_ascent WHERE depart_plan='${planId}'`, (error, result) => {
      if (error) {
        console.log(error);
        res.status(500).json({ success: false, message: error });
        return
      }
      res.send(result);
    });
  })

  app.put(
    "/eventList/:eventId/department/:departmentId/plan/:planId/labaAscents",
    passport.authenticate("jwt", { session: false }),
    requirePlanAccess,
    async (req, res) => {
      const { eventId, departmentId, planId } = req.params;
      const { withAccept } = req.query;
      const { data, ascent_date } = req.body;
      if (!Array.isArray(data) || !data.length) return res.sendStatus(400);
      const saved = await inOpenEvent(eventId, async connection => {
        const [[plan]] = await connection.execute(
          "SELECT id FROM depart_plan WHERE id = ? AND department = ? FOR UPDATE", [planId, departmentId]
        );
        if (!plan) return false;
        await connection.execute("DELETE FROM laba_route_ascent WHERE depart_plan = ?", [planId]);
        await connection.query(
          `INSERT INTO laba_route_ascent (depart_plan, ascent_member, ascent_date, ascent_belay, ascent_type, laba_route)
           VALUES ?`,
          [data.map(({ ascent_member, ascent_belay, ascent_type, laba_route }) =>
            [planId, ascent_member, ascent_date, ascent_belay, ascent_type, laba_route])]
        );
        if (withAccept) {
          await connection.execute(
            "UPDATE depart_plan SET accepted = 'Зачтено', updated_date = CURRENT_TIMESTAMP WHERE id = ?", [planId]
          );
        }
        return true;
      });
      if (!saved) return res.sendStatus(404);
      res.json({ success: true });
    }
  );
};

module.exports = eventDepartPlanLabaAscentRouter;
