// Load the MySQL pool connection
const pool = require("../mysql");

// Route the app
const eventStatisticRouter = (app, passport) => {
  app.get(
    "/eventList/:id/statistics",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const id = req.params.id;
      const queries = [];
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT count(*) as result_count FROM eventmemb em
                        WHERE em.eventmemb_even=${id}`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "total_members",
                  statistics: "Количество участников",
                  result: result[0].result_count,
                });
              }
            }
          );
        })
      );
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT size_cloth, count(em.id) as result_count FROM eventmemb em
                        LEFT JOIN member m on m.id=em.eventmemb_memb
                        WHERE em.eventmemb_even=${id}
                        GROUP BY size_cloth`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "size_cloth",
                  statistics: "Размеры одежды",
                  result: result
                    .map((item) => `${item.size_cloth}(${item.result_count})`)
                    .join(", "),
                });
              }
            }
          );
        })
      );
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT count(em.id) as result_count FROM eventmemb em
                        LEFT JOIN member m on m.id=em.eventmemb_memb
                        WHERE em.eventmemb_even=${id} AND m.memb_city IS NOT NULL
                        GROUP BY memb_city`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "city",
                  statistics: "Города участников",
                  result: result.length,
                });
              }
            }
          );
        })
      );
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT s.sub_name, count(em.id) as result_count FROM eventmemb em
                        LEFT JOIN member m on m.id=em.eventmemb_memb
                        LEFT JOIN city c on c.id=m.memb_city
                        LEFT JOIN subekt s on s.id=c.city_sub
                        WHERE em.eventmemb_even=${id} AND m.memb_city IS NOT NULL
                        GROUP BY city_sub, s.sub_name
                        ORDER BY s.sub_name ASC`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "region",
                  statistics: "Регионы участников",
                  result: result.length
                    ? `${result.length} (${result.map((item) => item.sub_name).join(", ")})`
                    : 0,
                });
              }
            }
          );
        })
      );
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT o.okr_name, count(em.id) as result_count FROM eventmemb em
                        LEFT JOIN member m on m.id=em.eventmemb_memb
                        LEFT JOIN city c on c.id=m.memb_city
                        LEFT JOIN subekt s on s.id=c.city_sub
                        LEFT JOIN okrug o on o.id=s.sub_okr
                        WHERE em.eventmemb_even=${id} AND m.memb_city IS NOT NULL
                        GROUP BY sub_okr, o.okr_name
                        ORDER BY o.okr_name ASC`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "okrug",
                  statistics: "Округа участников",
                  result: result.length
                    ? `${result.length} (${result.map((item) => item.okr_name).join(", ")})`
                    : 0,
                });
              }
            }
          );
        })
      );
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT ctry.count_name, count(em.id) as result_count FROM eventmemb em
                        LEFT JOIN member m on m.id=em.eventmemb_memb
                        LEFT JOIN city c on c.id=m.memb_city
                        LEFT JOIN subekt s on s.id=c.city_sub
                        LEFT JOIN okrug o on o.id=s.sub_okr
                        LEFT JOIN country ctry on ctry.id=o.okr_count
                        WHERE em.eventmemb_even=${id} AND m.memb_city IS NOT NULL
                        GROUP BY okr_count, ctry.count_name
                        ORDER BY ctry.count_name ASC`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "country",
                  statistics: "Страны участников",
                  result: result.length
                    ? `${result.length} (${result.map((item) => item.count_name).join(", ")})`
                    : 0,
                });
              }
            }
          );
        })
      );
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT r.rout_comp, count(dp.id) as result_count, SUM(count(dp.id)) OVER() as total_count FROM depart_plan dp
                        LEFT JOIN depart d on d.id=dp.department
                        LEFT JOIN route r on r.id=dp.route
                        WHERE d.depart_event=${id} AND dp.type='Восхождение' AND dp.accepted='Зачтено' 
                        GROUP BY r.rout_comp
                        ORDER BY r.rout_comp ASC`,
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                const currentResult = result
                  .map((item) => `${item.rout_comp}(${item.result_count})`)
                  .join(", ");
                resolve({
                  id: "rout_count",
                  statistics: "Схожено маршрутов",
                  result: result.length
                    ? `${result[0].total_count}: ${currentResult}`
                    : 0,
                });
              }
            }
          );
        })
      );
      Promise.all(queries)
        .then((resultsArray) => {
          res.send(resultsArray);
        })
        .catch((error) => {
          console.error(error);
          res.status(500).json({ success: false, message: error });
          return;
        });
    }
  );

  // Yearly statistics for events ending in a specific year
  app.get(
    "/yearStatistic/:year",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const year = req.params.year;
      const queries = [];

      // Unique participants (deduplicated by eventmemb_memb)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT COUNT(DISTINCT em.eventmemb_memb) as result_count FROM eventmemb em
             WHERE em.eventmemb_even IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "total_members",
                  statistics: "Количество участников",
                  result: result[0].result_count,
                });
              }
            }
          );
        })
      );

      // Size of clothing (deduplicated)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT size_cloth, COUNT(DISTINCT em.eventmemb_memb) as result_count 
             FROM eventmemb em
             LEFT JOIN member m on m.id=em.eventmemb_memb
             WHERE em.eventmemb_even IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)
             GROUP BY size_cloth`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "size_cloth",
                  statistics: "Размеры одежды",
                  result: result
                    .map((item) => `${item.size_cloth}(${item.result_count})`)
                    .join(", "),
                });
              }
            }
          );
        })
      );

      // Cities count (deduplicated)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT COUNT(DISTINCT m.memb_city) as result_count FROM eventmemb em
             LEFT JOIN member m on m.id=em.eventmemb_memb
             WHERE em.eventmemb_even IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)
             AND m.memb_city IS NOT NULL`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "city",
                  statistics: "Города участников",
                  result: result[0].result_count,
                });
              }
            }
          );
        })
      );

      // Regions (deduplicated)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT DISTINCT s.sub_name FROM eventmemb em
             LEFT JOIN member m on m.id=em.eventmemb_memb
             LEFT JOIN city c on c.id=m.memb_city
             LEFT JOIN subekt s on s.id=c.city_sub
             WHERE em.eventmemb_even IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)
             AND m.memb_city IS NOT NULL`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "region",
                  statistics: "Регионы участников",
                  result: result.length
                    ? `${result.length} (${result.map((item) => item.sub_name).join(", ")})`
                    : 0,
                });
              }
            }
          );
        })
      );

      // Okrug (deduplicated)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT DISTINCT o.okr_name FROM eventmemb em
             LEFT JOIN member m on m.id=em.eventmemb_memb
             LEFT JOIN city c on c.id=m.memb_city
             LEFT JOIN subekt s on s.id=c.city_sub
             LEFT JOIN okrug o on o.id=s.sub_okr
             WHERE em.eventmemb_even IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)
             AND m.memb_city IS NOT NULL`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "okrug",
                  statistics: "Округа участников",
                  result: result.length
                    ? `${result.length} (${result.map((item) => item.okr_name).join(", ")})`
                    : 0,
                });
              }
            }
          );
        })
      );

      // Countries (deduplicated)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT DISTINCT ctry.count_name FROM eventmemb em
             LEFT JOIN member m on m.id=em.eventmemb_memb
             LEFT JOIN city c on c.id=m.memb_city
             LEFT JOIN subekt s on s.id=c.city_sub
             LEFT JOIN okrug o on o.id=s.sub_okr
             LEFT JOIN country ctry on ctry.id=o.okr_count
             WHERE em.eventmemb_even IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)
             AND m.memb_city IS NOT NULL`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                resolve({
                  id: "country",
                  statistics: "Страны участников",
                  result: result.length
                    ? `${result.length} (${result.map((item) => item.count_name).join(", ")})`
                    : 0,
                });
              }
            }
          );
        })
      );

      // Routes completed (by unique participants per route)
      queries.push(
        new Promise((resolve, reject) => {
          pool.query(
            `SELECT r.rout_comp, COUNT(DISTINCT dp.department) as result_count, SUM(COUNT(DISTINCT dp.department)) OVER() as total_count
             FROM depart_plan dp
             LEFT JOIN depart d on d.id=dp.department
             LEFT JOIN route r on r.id=dp.route
             WHERE d.depart_event IN (SELECT id FROM eventalp WHERE YEAR(event_finish) = ?)
             AND dp.type='Восхождение' AND dp.accepted='Зачтено'
             GROUP BY r.rout_comp
             ORDER BY r.rout_comp ASC`,
            [year],
            (error, result) => {
              if (error) {
                reject(error);
              } else {
                const currentResult = result
                  .map((item) => `${item.rout_comp}(${item.result_count})`)
                  .join(", ");
                resolve({
                  id: "rout_count",
                  statistics: "Схожено маршрутов",
                  result: result.length
                    ? `${result[0].total_count}: ${currentResult}`
                    : 0,
                });
              }
            }
          );
        })
      );

      Promise.all(queries)
        .then((resultsArray) => {
          res.send(resultsArray);
        })
        .catch((error) => {
          console.error(error);
          res.status(500).json({ success: false, message: error });
          return;
        });
    }
  );
};
// Export the router
module.exports = eventStatisticRouter;
