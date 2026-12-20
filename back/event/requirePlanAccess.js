const pool = require("../mysql");
const { eventHeadCoachQuery } = require("./headCoach");

// The create route has no plan ID. All other writes must match the full URL.
function requirePlanAccess(req, res, next) {
  const { eventId, departmentId } = req.params;
  const planId = req.params.id ?? req.params.planId;
  const ids = [eventId, departmentId];
  if (planId !== undefined) ids.push(planId);
  if (!ids.every(id => /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)))) {
    return res.sendStatus(400);
  }

  const memberId = Number(req.user.user_member_id);
  const admin = req.user.user_role === "ADMIN_ROLE";
  if (!admin && !(memberId > 0)) return res.sendStatus(403);

  const headCoach = eventHeadCoachQuery("e", memberId || null);
  pool.execute(
    `SELECT ${headCoach.sql} AS isHeadCoach, d.depart_inst
       FROM eventalp e
       JOIN depart d ON d.depart_event = e.id
       ${planId === undefined ? "" : "JOIN depart_plan dp ON dp.department = d.id"}
      WHERE e.id = ? AND d.id = ?
       ${planId === undefined ? "" : "AND dp.id = ?"}
      LIMIT 1`,
    [...headCoach.params, ...ids],
    (error, rows) => {
      if (error) return res.sendStatus(500);
      const department = rows[0];
      if (!department) return res.sendStatus(404);
      if (admin || department.isHeadCoach || memberId === department.depart_inst) {
        return next();
      }
      return res.sendStatus(403);
    }
  );
}

module.exports = requirePlanAccess;
