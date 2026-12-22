// Load the MySQL pool connection
const pool = require("./mysql");
const { sql } = require("drizzle-orm");
const { eventHeadCoachQuery } = require("./event/headCoach");

const headCoach = eventHeadCoachQuery("e", sql`m.id`);

// Route the app
const profileRouter = (app, passport) => {
  app.get(
    "/current",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { user_id, user_role, user_member_id } = req.user;
      pool.query(
        `SELECT m.memb, b_m.position,
           EXISTS (SELECT 1 FROM eventalp e WHERE ${headCoach.sql}) AS isHeadCoach
         FROM member m
         LEFT JOIN board_members b_m ON b_m.member_id = m.id
         WHERE m.id = ?`,
        [...headCoach.params, user_member_id ?? null],
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          if (result[0]) {
            const { memb, position, isHeadCoach } = result[0];
            res.send({
              id: user_id,
              role: user_role,
              memberId: user_member_id,
              isClubMember: memb,
              isBoardMember: !!position,
              isHeadCoach: Boolean(isHeadCoach),
            });
            return;
          }
          res.status(500).json({ success: false });
        }
      );

    }
  );

  app.get(
    "/profile/:id",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      res.set("Cache-Control", "private, no-store");
      const id = req.params.id;
      const currentUserId = req.user.user_id

      if (currentUserId != id) {
        res.status(500).json({ result: 'Нельзя получить данные по другому профилю' });
        return
      }
      pool.query(
        `SELECT u.*, m.*, c.name_city,
      CONVERT(m.photo_preview USING utf8) as member_photo 
      FROM mtc_db.user u 
      RIGHT JOIN member m on m.user_id=u.id 
      LEFT JOIN city c on c.id=m.memb_city
      WHERE u.id=${id}`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          if (result[0]) {
            const { name_city, memb_city, password, password_bckp, password_reset_token, password_reset_date, ...rest } = result[0];

            res.send({
              ...rest,
              share_activity: Boolean(rest.share_activity),
              city: memb_city ? { name_city, id: memb_city } : null,
            });
            return
          }
          res.status(500).json({ success: false });
        }
      );
    }
  );
  app.patch(
    "/profile/activity-sharing",
    passport.authenticate("jwt", { session: false }),
    async (req, res) => {
      res.set("Cache-Control", "private, no-store");
      const { share_activity } = req.body ?? {};
      if (typeof share_activity !== "boolean") {
        return res.status(400).json({ message: "Некорректное согласие на показ данных" });
      }

      const { user_id, user_member_id } = req.user;
      if (!user_member_id) return res.sendStatus(404);

      try {
        const [result] = await pool.promise().execute(
          "UPDATE member SET share_activity = ? WHERE id = ? AND user_id = ?",
          [share_activity, user_member_id, user_id],
        );
        if (!result.affectedRows) return res.sendStatus(404);
        return res.json({ share_activity });
      } catch (error) {
        console.error("Could not update member activity sharing", error);
        return res.status(500).json({ message: "Не удалось сохранить настройку видимости" });
      }
    },
  );
  app.get(
    "/profile/:id/photo",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const id = req.params.id;
      const currentUserId = req.user.user_id

      if (currentUserId != id) {
        res.status(500).json({ result: 'Нельзя получить данные по другому профилю' });
        return
      }
      pool.query(
        `SELECT CONVERT(m_p.photo USING utf8) as member_photo 
      FROM mtc_db.user u 
      RIGHT JOIN member m on m.user_id=u.id 
      LEFT JOIN member_photo m_p on m_p.id=m.id 
      WHERE u.id=${id}`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          if (result[0]) {
            res.send(result[0]);
            return
          }
          res.status(500).json({ success: false });
        }
      );
    }
  );
  app.post(
    "/profile",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { id, size_cloth, size_shoe, tel_1, tel_2, gender, fio, date_birth, memb_city, emergency_contact, about_me } =
        req.body;

      const currentUserMemberId = req.user.user_member_id
      if (currentUserMemberId != id) {
        res.status(500).json({ result: 'Нельзя обновить данные по другому профилю' });
        return
      }

      pool.query(
        `UPDATE member 
      SET size_cloth='${size_cloth}',
      size_shoe='${size_shoe}',
      tel_1='${tel_1}',
      tel_2='${tel_2}',
      gender='${gender}',
      fio='${fio}',
      date_birth='${date_birth}',
      memb_city=?,
      emergency_contact=?,
      about_me=?
      WHERE id=${id}`,
        [memb_city || null, emergency_contact || null, about_me || null],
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
    "/profile/:id/setPhoto",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const id = req.params.id;
      const { newPhoto, newPhotoPreview } =
        req.body;

      const currentUserMemberId = req.user.user_member_id
      if (currentUserMemberId != id) {
        res.status(500).json({ result: 'Нельзя обновить данные по другому профилю' });
        return
      }

      pool.query(
        `INSERT INTO member_photo (id, photo)
          VALUES (${id}, '${newPhoto}')
          ON DUPLICATE KEY UPDATE
            photo = '${newPhoto}'`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          pool.query(
            `UPDATE member 
            SET photo_preview='${newPhotoPreview}'
            WHERE id=${id}`,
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
    }
  );
};

// Export the router
module.exports = profileRouter;
