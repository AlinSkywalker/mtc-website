const pool = require("../mysql").promise();

const recordQueries = {
  ascents: `SELECT a.id, a.asc_date, a.asc_typ, a.asc_ruk, a.asc_kolu, a.asc_times,
                   a.asc_timesf, r.rout_name, r.rout_comp, m.mount_name, e.event_name
            FROM ascent a
            LEFT JOIN route r ON r.id = a.asc_route
            LEFT JOIN mount m ON m.id = r.rout_mount
            LEFT JOIN eventalp e ON e.id = a.asc_event
            WHERE a.asc_memb = ?
            ORDER BY a.asc_date DESC, a.id DESC`,
  training: `SELECT a.id, a.ascent_date, a.ascent_belay, t.labatr_name, t.labatr_sl, l.laba_name
             FROM laba_route_ascent a
             LEFT JOIN laba_tr t ON t.id = a.laba_route
             LEFT JOIN laba l ON l.id = t.labatr_lab
             WHERE a.ascent_member = ?
             ORDER BY a.ascent_date DESC, a.id DESC`,
  exams: `SELECT id, zach_name, zach_grade, zach_e1, zach_e2, zach_date, zach_note
          FROM membalpzach
          WHERE zachmemb = ?
          ORDER BY zach_date DESC, id DESC`,
  ranks: `SELECT id, type, ball, date_completion, date_pr, nomer_prik, gde_pris
          FROM member_sport_category
          WHERE member = ?
          ORDER BY date_completion DESC, id DESC`,
  events: `SELECT DISTINCT e.id, e.event_name, e.event_desc, e.event_start, e.event_finish
           FROM eventmemb em
           JOIN eventalp e ON e.id = em.eventmemb_even
           WHERE em.eventmemb_memb = ?
           ORDER BY e.event_start DESC, e.id DESC`,
};

function publicMemberRouter(app, passport) {
  app.get("/public/members/:id", passport.authenticate("jwt", { session: false }), async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    const id = Number(req.params.id);
    if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
      return res.status(400).json({ message: "Invalid member ID" });
    }

    try {
      const [[member]] = await pool.execute(
        `SELECT m.fio, m.share_activity,
                COALESCE(NULLIF(CONVERT(m.photo_preview USING utf8mb4), ''),
                         NULLIF(CONVERT(p.photo USING utf8mb4), '')) AS member_photo
         FROM member m
         LEFT JOIN member_photo p ON p.id = m.id
         WHERE m.id = ?`,
        [id]
      );

      if (!member) return res.status(404).json({ message: "Member not found" });

      const shareActivity = Boolean(member.share_activity);
      const records = await Promise.all(
        Object.entries(recordQueries).map(async ([key, sql]) => {
          if (!shareActivity) return [key, []];
          const [rows] = await pool.execute(sql, [id]);
          return [key, rows];
        })
      );

      return res.json({ ...member, share_activity: shareActivity, ...Object.fromEntries(records) });
    } catch (error) {
      console.error("Could not load public member profile", error);
      return res.status(500).json({ message: "Could not load member" });
    }
  });
}

module.exports = publicMemberRouter;
