// Load the MySQL pool connection
const pool = require("../mysql");
const getDatesInRange = require("../getDatesInRange");
const checkAdminAccess = require("../authAdminRoleMiddleware");
const { eventHeadCoachQuery } = require("./headCoach");

// Route the app
function validateTimezone(req, res, next) {
  const timezone = req.body?.timezone;
  if (timezone === undefined || timezone === "UTC" || Intl.supportedValuesOf("timeZone").includes(timezone)) {
    return next();
  }
  return res.status(400).json({ message: "Неизвестный часовой пояс" });
}

const eventListRouter = (app, passport) => {
  for (const [action, status] of [["close", "closed"], ["open", "open"]]) {
    app.post(
      `/eventList/:eventId/${action}`,
      passport.authenticate("jwt", { session: false }),
      checkAdminAccess(),
      async (req, res) => {
        const { eventId } = req.params;
        if (!/^[1-9]\d*$/.test(eventId)) return res.sendStatus(400);
        const [result] = await pool.promise().execute(
          `UPDATE eventalp SET
             updated_date = CASE WHEN status <> ? THEN CURRENT_TIMESTAMP ELSE updated_date END,
             status = ?
           WHERE id = ?`,
          [status, status, eventId]
        );
        if (!result.affectedRows) return res.sendStatus(404);
        res.json({ status });
      }
    );
  }

  app.get(
    "/eventList/",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { show } = req.query;
      const headCoach = eventHeadCoachQuery("e", req.user.user_member_id ?? null);
      const isPastList = show === 'past'
      const isFutureList = show === 'future'
      const whereAndOrderClause =
        isPastList
          ? 'WHERE e.event_finish<CURRENT_TIMESTAMP ORDER BY e.event_start DESC' :
          isFutureList ? 'WHERE e.event_finish>=CURRENT_TIMESTAMP ORDER BY e.event_start ASC' :
            'ORDER BY e.event_start DESC'

      pool.query(
        `SELECT e.*, ${headCoach.sql} AS isHeadCoach,
                m_ob.fio as ob_fio, m_st.fio as st_fio, e_r.raion_names, e_r.raion_ids, m_organizer.fio as organizer_fio
            FROM eventalp e
            LEFT JOIN member m_ob on e.event_ob = m_ob.id
            LEFT JOIN member m_st on e.event_st = m_st.id
            LEFT JOIN member m_organizer on e.event_organizer = m_organizer.id
            LEFT JOIN (
                SELECT
                  e_r.event_m,
                  GROUP_CONCAT(r.rai_name SEPARATOR '||') as raion_names,
                  GROUP_CONCAT(r.id SEPARATOR '||') as raion_ids
                FROM
                  eventalp_in_raion e_r
                LEFT JOIN raion r on
                  r.id = e_r.raion_m
                GROUP BY
                  e_r.event_m) e_r on
                e_r.event_m = e.id
                ${whereAndOrderClause}`,
        headCoach.params,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          const fullResult = result.map((item) => {
            const raion_name_list = item.raion_names?.split("||");
            const raion_id_list = item.raion_ids
              ?.split("||")
              .map((item) => Number(item));
            const raion_name = raion_name_list?.join(", ");
            return { ...item, isHeadCoach: Boolean(item.isHeadCoach), raion_name_list, raion_id_list, raion_name };
          });
          res.send(fullResult);
        }
      );
    }
  );

  app.get(
    "/mainPageEventList/",
    (req, res) => {
      pool.query(
        `SELECT e.*, m_ob.fio as ob_fio, m_st.fio as st_fio, 
			e_r.raion_names, e_r.raion_ids,
			m_organizer.fio as organizer_fio,
			e_b.base_names,base_ids,
			e_d.depart_types,e_d.depart_start_dates,e_d.depart_finish_dates,e_d.depart_instructors_fio,depart_instructors_id
            FROM eventalp e
            LEFT JOIN member m_ob on e.event_ob = m_ob.id
            LEFT JOIN member m_st on e.event_st = m_st.id
            LEFT JOIN member m_organizer on e.event_organizer = m_organizer.id
            LEFT JOIN (
                SELECT
                  e_r.event_m,
                  GROUP_CONCAT(r.rai_name SEPARATOR '||') as raion_names,
                  GROUP_CONCAT(r.id SEPARATOR '||') as raion_ids
                FROM
                  eventalp_in_raion e_r
                LEFT JOIN raion r on
                  r.id = e_r.raion_m
                GROUP BY
                  e_r.event_m) e_r on e_r.event_m = e.id
              LEFT JOIN (
                SELECT
                  e_b.event_m,
                  GROUP_CONCAT(b.base_name SEPARATOR '||') as base_names,
                  GROUP_CONCAT(b.id SEPARATOR '||') as base_ids
                FROM
                  base_in_eventalp e_b
                LEFT JOIN base b on
                  b.id = e_b.base_m
                GROUP BY
                  e_b.event_m) e_b on e_b.event_m = e.id
              LEFT JOIN (
                SELECT
                  d.depart_event,
                  GROUP_CONCAT(d.depart_tip SEPARATOR '||') as depart_types,
                  GROUP_CONCAT(d.depart_dates SEPARATOR '||') as depart_start_dates,
                  GROUP_CONCAT(d.depart_datef SEPARATOR '||') as depart_finish_dates,
                  GROUP_CONCAT(m.fio SEPARATOR '||') as depart_instructors_fio,
                  GROUP_CONCAT(m.id SEPARATOR '||') as depart_instructors_id
                FROM
                  depart d
                LEFT JOIN member m on
                  m.id = d.depart_inst
                WHERE d.depart_tip<>'ХЗ'
                GROUP BY
                  d.depart_event) e_d on e_d.depart_event = e.id
              WHERE e.event_finish>=CURRENT_TIMESTAMP 
              ORDER BY e.event_start ASC`,
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          const fullResult = result.map((item) => {
            const { raion_names, raion_ids, base_names, base_ids, depart_types, depart_start_dates,
              depart_finish_dates, depart_instructors_fio, depart_instructors_id, ...rest } = item || {}
            const raion_name_list = item.raion_names?.split("||");
            const raion_id_list = item.raion_ids
              ?.split("||")
              .map((item) => Number(item));
            const base_names_list = item.base_names?.split("||");
            const base_id_list = item.base_ids?.split("||");
            const depart_types_list = item.depart_types?.split("||");
            const depart_start_dates_list = item.depart_start_dates?.split("||");
            const depart_finish_dates_list = item.depart_finish_dates?.split("||");
            const depart_instructors_fio_list = item.depart_instructors_fio?.split("||");
            const depart_instructors_id_list = item.depart_instructors_id?.split("||");
            return {
              ...rest,
              raion_name_list,
              raion_id_list,
              base_names_list,
              base_id_list,
              depart_types_list,
              depart_start_dates_list,
              depart_finish_dates_list,
              depart_instructors_fio_list,
              depart_instructors_id_list
            };
          });
          res.send(fullResult);
        }
      );
    }
  );

  app.put(
    "/eventList/",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    validateTimezone,
    (req, res) => {
      const {
        event_name,
        event_start,
        event_finish,
        event_st,
        event_ob,
        event_doctor,
        event_desc,
        event_full_desc,
        event_organizer,
        raion_id_list,
        price,
        price_sport,
        price_tourist,
        sport_prepayment
      } = req.body;
      pool.query(
        `INSERT INTO eventalp (timezone, event_name, event_start, event_finish, event_st, event_ob,
          event_organizer, event_desc, event_doctor, event_full_desc, price, price_sport,
          price_tourist, sport_prepayment, price_desc, price_sport_desc, price_tourist_desc)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, NULL, NULL)`,
        [req.body.timezone ?? "Europe/Moscow", event_name, event_start, event_finish,
          event_st, event_ob, event_organizer || null, event_desc, event_doctor || null,
          event_full_desc, price || null, price_sport || null, price_tourist || null, sport_prepayment || null],
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          const eventId = result.insertId;
          const eventRaionValues = raion_id_list
            .map((item) => `(${eventId},${item})`)
            .join(", ");
          pool.query(
            `INSERT INTO eventalp_in_raion (event_m, raion_m) VALUES ${eventRaionValues}`,
            (error, result) => {
              if (error) {
                console.log(error);
                res.status(500).json({ success: false, message: error });
                return;
              }
              const eventDateStart = new Date(event_start);
              const eventDateFinish = new Date(event_finish);
              const dates = getDatesInRange(eventDateStart, eventDateFinish);
              const insertValueString = dates
                .map(
                  (item) =>
                    `(${eventId},${event_st},${event_ob}, ${event_doctor || null}, '${item}')`
                )
                .join(", ");
              pool.query(
                `INSERT INTO event_management_staff ( event, st, ob,doctor, date) 
              VALUES ${insertValueString}`,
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
    }
  );

  app.get(
    "/eventList/:id",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const id = req.params.id;
      const headCoach = eventHeadCoachQuery("e", req.user.user_member_id ?? null);
      pool.query(
        `SELECT e.*, ${headCoach.sql} AS isHeadCoach,
                m_ob.fio as ob_fio, m_st.fio as st_fio, e_r.raion_names, e_r.raion_ids, m_organizer.fio as organizer_fio, m_d.fio as doctor_fio
        FROM eventalp e 
      LEFT JOIN member m_ob on e.event_ob = m_ob.id
      LEFT JOIN member m_st on e.event_st = m_st.id
      LEFT JOIN member m_d on e.event_doctor = m_d.id
      LEFT JOIN member m_organizer on e.event_organizer = m_organizer.id
      LEFT JOIN (
        SELECT
          e_r.event_m,
          GROUP_CONCAT(r.rai_name SEPARATOR '||') as raion_names,
          GROUP_CONCAT(r.id SEPARATOR '||') as raion_ids
        FROM
          eventalp_in_raion e_r
        LEFT JOIN raion r on
          r.id = e_r.raion_m
        GROUP BY
          e_r.event_m) e_r on e_r.event_m = e.id
      WHERE e.id = ?`,
        [...headCoach.params, id],
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          if (result.length == 0) {
            res.send("Ничего не найдено");
            return;
          }
          const {
            ob_fio,
            event_ob,
            st_fio,
            event_st,
            doctor_fio,
            event_doctor,
            rai_name,
            event_raion,
          } = result[0];
          // console.log(result[0])
          const raion_name_list = result[0].raion_names?.split("||");
          const raion_id_list = result[0].raion_ids
            ?.split("||")
            .map((item) => Number(item));
          const raion_name = raion_name_list?.join(", ");
          const fullResult = {
            ...result[0],
            isHeadCoach: Boolean(result[0].isHeadCoach),
            ob: { fio: ob_fio, id: event_ob },
            st: { fio: st_fio, id: event_st },
            doctor: { fio: doctor_fio, id: event_doctor },
            raion: { rai_name, id: event_raion },
            raion_name_list,
            raion_id_list,
            raion_name,
          };
          res.send(fullResult);
        }
      );
    }
  );

  app.post(
    "/eventList/:id",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    validateTimezone,
    (req, res) => {
      const id = req.params.id;
      const {
        event_name,
        event_start,
        event_finish,
        event_st,
        event_ob,
        event_doctor,
        event_organizer,
        event_desc,
        event_full_desc,
        price,
        price_sport,
        price_tourist,
        price_desc,
        price_sport_desc,
        price_tourist_desc,
        raion_id_list,
        isDatesChanged,
        background_color,
        sport_prepayment,
      } = req.body;
      const eventRaionValues = raion_id_list
        .map((item) => `(${id},${item})`)
        .join(", ");
      pool.query(
        `UPDATE eventalp SET 
        timezone=COALESCE(?, timezone),
        event_name=?,
        event_start=?,
        event_finish=?,
        event_st=${event_st},
        event_ob=${event_ob},
        event_doctor=${event_doctor || null},
        event_organizer=${event_organizer || null},
        event_desc=?,
        event_full_desc=?,
        price=?,
        price_sport=?,
        price_tourist=?,
        price_desc=?,
        price_sport_desc=?,
        price_tourist_desc=?,
        background_color=?,
        sport_prepayment=?,
        updated_date=CURRENT_TIMESTAMP WHERE id=${id}`,
        [req.body.timezone ?? null, event_name, event_start, event_finish, event_desc, event_full_desc, price || null, price_sport || null, price_tourist || null, price_desc || null, price_sport_desc || null, price_tourist_desc || null, background_color || null, sport_prepayment || null],
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          pool.query(
            `DELETE FROM eventalp_in_raion WHERE event_m=${id}`,
            (error, result) => {
              if (error) {
                console.log(error);
                res.status(500).json({ success: false, message: error });
                return;
              }
              pool.query(
                `INSERT INTO eventalp_in_raion (event_m, raion_m) VALUES ${eventRaionValues}`,
                (error, result) => {
                  if (error) {
                    console.log(error);
                    res.status(500).json({ success: false, message: error });
                    return;
                  }
                  if (isDatesChanged) {
                    const eventDateStart = new Date(event_start);
                    const eventDateFinish = new Date(event_finish);
                    const dates = getDatesInRange(
                      eventDateStart,
                      eventDateFinish
                    );
                    const queryString = dates
                      .map((item) => `ROW ('${item}')`)
                      .join(",");
                    pool.query(
                      `DELETE FROM event_management_staff
                          WHERE event = ${id} AND date IN (SELECT * FROM (SELECT e_m_s_2.date FROM event_management_staff e_m_s_2
                          LEFT JOIN (
                              VALUES 
                                 ${queryString}
                          ) as new_dates(item) on new_dates.item= e_m_s_2.date
                          WHERE e_m_s_2.event = ${id} and item IS NULL) as t)`,
                      (error, result) => {
                        if (error) {
                          console.log(error);
                          res
                            .status(500)
                            .json({ success: false, message: error });
                          return;
                        }
                        const queryString = dates
                          .map((item) => `ROW (${id},'${item}')`)
                          .join(",");
                        pool.query(
                          `INSERT INTO event_management_staff (event, date) 
                            SELECT new_dates.event, item FROM 
                              (
                                  VALUES 
                                  ${queryString}
                              ) as new_dates(event, item)
                              LEFT OUTER JOIN event_management_staff e_m_s on new_dates.item= e_m_s.date and e_m_s.event = ${id}
                              WHERE e_m_s.date IS NULL`,
                          (error, result) => {
                            if (error) {
                              console.log(error);
                              res
                                .status(500)
                                .json({ success: false, message: error });
                              return;
                            }
                            res.json({ success: true });
                          }
                        );
                      }
                    );
                  } else {
                    res.json({ success: true });
                  }
                }
              );
            }
          );
        }
      );
    }
  );
  app.delete(
    "/eventList/:id",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    (req, res) => {
      const id = req.params.id;
      pool.query(`DELETE FROM eventalp WHERE id=${id}`, (error, result) => {
        if (error) {
          console.log(error);
          res.status(500).json({ success: false, message: error });
          return;
        }
        res.send(result);
      });
    }
  );
};
// Export the router
module.exports = eventListRouter;
