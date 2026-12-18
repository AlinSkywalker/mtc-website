// Load the MySQL pool connection
const pool = require("../mysql");

// Route the app
const eventEquipmentRouter = (app, passport) => {
  // Public packing list mirrors the date range of /mainPageEventList.
  app.get("/public/events/:eventId/equipment", async (req, res) => {
    const id = Number(req.params.eventId);
    if (!Number.isSafeInteger(id) || id <= 0) return res.sendStatus(400);
    try {
      const [rows] = await pool.promise().query(
        `SELECT ee.id, ee.type, ee.quantity, e.equip_name, e.equip_type, e.equip_desc
         FROM event_equipment ee
         JOIN eventalp ev ON ev.id = ee.event_id
         JOIN equip e ON e.id = ee.equip_id
         WHERE ev.id = ? AND ev.event_finish >= CURRENT_TIMESTAMP
         ORDER BY ee.type, e.equip_type, e.equip_name`,
        [id],
      );
      res.json(rows);
    } catch (error) {
      console.error(error);
      res.sendStatus(500);
    }
  });

  app.get(
    "/eventList/:eventId/equipment",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { eventId } = req.params;
      pool.query(
        `SELECT e_e.*, e.equip_name, e.equip_desc, e.equip_type
                  FROM event_equipment e_e
                  LEFT JOIN equip e on e.id = e_e.equip_id
                  WHERE e_e.event_id = ${eventId}
                  ORDER BY e_e.type,e.equip_type, e.equip_name ASC`,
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
    "/eventList/:eventId/equipment",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { eventId } = req.params;
      const { equip_id, quantity, type } =
        req.body;
      pool.query(
        `INSERT INTO event_equipment ( event_id,equip_id, quantity, type) 
            VALUES(?,?,?,?)`,
        [
          eventId, equip_id || null, quantity, type
        ],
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
    "/eventList/:eventId/equipment/:id",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const id = req.params.id;
      const { equip_id, quantity, type } =
        req.body;
      pool.query(
        `UPDATE event_equipment SET 
          equip_id=?,
          quantity=?,
          type=?,
          updated_date=CURRENT_TIMESTAMP 
          WHERE id=${id}`,
        [
          equip_id, quantity, type
        ],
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

  app.delete(
    "/eventList/:eventId/equipment/:id",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const id = req.params.id;
      pool.query(
        `DELETE FROM event_equipment WHERE id=${id}`,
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
    "/eventList/:eventId/copyEquipmentTemplate",
    passport.authenticate("jwt", { session: false }),
    (req, res) => {
      const { eventId } = req.params;
      const { templateId } = req.body;
      pool.query(
        `INSERT INTO event_equipment (event_id, equip_id, quantity, type)
          SELECT '${eventId}', equip_id, quantity, type
          FROM event_equipment
          WHERE template_id=${templateId}
        `,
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
};

// Export the router
module.exports = eventEquipmentRouter;
