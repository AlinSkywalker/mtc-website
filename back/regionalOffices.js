// Load the MySQL pool connection
const pool = require("./mysql");
const { DrizzleQueryError, eq, getTableColumns, sql } = require("drizzle-orm");
const db = require("./db");
const { regionalOffices, member, subekt } = require("./schemas/regionalOfficesSchema");
const checkAdminAccess = require('./authAdminRoleMiddleware');

/** @typedef {import("../api/openapi").paths["/regionalOffices/"]["get"]["responses"][200]["content"]["application/json"]} RegionalOfficesResponse */

// Route the app
const regionalOfficesRouter = (app, passport) => {
  app.get(
    "/regionalOffices/",
    async (req, res) => {
      try {
        const photoPreview = sql`CONVERT(${member.photo_preview} USING utf8)`
          .mapWith(/** @param {string | null} value */ (value) => value);
        /** @satisfies {RegionalOfficesResponse} */
        const body = await db.select({
          ...getTableColumns(regionalOffices),
          fio: member.fio,
          tel_1: member.tel_1,
          memb_email: member.memb_email,
          sub_name: subekt.sub_name,
          photo_preview: photoPreview,
        })
          .from(regionalOffices)
          .leftJoin(member, eq(member.id, regionalOffices.director_member_id))
          .leftJoin(subekt, eq(subekt.id, regionalOffices.region));
        res.send(body);
      } catch (error) {
        const cause = error instanceof DrizzleQueryError ? error.cause : error;
        console.log(cause);
        res.status(500).json({ success: false, message: cause });
      }
    }
  );
  app.put(
    "/regionalOffices",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    (req, res) => {
      const { member_id, position } = req.body;
      pool.query(
        `INSERT INTO regional_offices (member_id, position) VALUES(?,?)`,
        [member_id, position],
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
  app.post(
    "/regionalOffices/:id",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    (req, res) => {
      const id = req.params.id;
      const { member_id, position } = req.body;
      pool.query(
        `UPDATE regional_offices SET 
      member_id='${member_id}',
      position='${position}', 
      updated_date=CURRENT_TIMESTAMP
      WHERE id=${id}`,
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
  app.delete(
    "/regionalOffices/:id",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    (req, res) => {
      const id = req.params.id;
      pool.query(`DELETE FROM regional_offices WHERE id=${id}`, (error, result) => {
        if (error) {
          console.log(error);
          res.status(500).json({ success: false, message: error });
          return;
        }
        res.json({ success: true });
      });
    }
  );
};

// Export the router
module.exports = regionalOfficesRouter;
