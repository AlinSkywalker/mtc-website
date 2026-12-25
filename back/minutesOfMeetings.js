// Load the MySQL pool connection
const { randomUUID } = require("node:crypto");
const { rm } = require("node:fs/promises");
const path = require("node:path");
const pool = require("./mysql");
const checkAdminAccess = require('./authAdminRoleMiddleware');

// Route the app
const minutesOfMeetingsRouter = (app, passport) => {
  app.get(
    "/minutesOfMeetings/",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    (req, res) => {
      pool.query(
        `SELECT * FROM minutes_of_meetings ORDER BY file_date DESC, id DESC`,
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
    "/minutesOfMeetings/",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    async (req, res) => {
      const file = req.files?.file;
      if (!file || Array.isArray(file) || !file.name || file.name.length > 256 || !file.size || file.truncated) {
        return res.status(400).json({ message: "Некорректный файл протокола" });
      }

      const filePath = `uploads_mtc/protocol/${randomUUID()}`;
      const diskPath = path.join(__dirname, filePath);
      try {
        await file.mv(diskPath);
        const [result] = await pool.promise().execute(
          `INSERT INTO minutes_of_meetings (file_path, file_name, file_title, file_date)
           VALUES (?, ?, ?, CURRENT_DATE)`,
          [filePath, file.name, file.name]
        );
        return res.status(201).json({ id: result.insertId });
      } catch (error) {
        await rm(diskPath, { force: true }).catch(console.error);
        console.error(error);
        return res.status(500).json({ message: "Не удалось сохранить протокол" });
      }
    }
  );
  app.get(
    "/minutesOfMeetings/file/:fileId",
    passport.authenticate("jwt", { session: false }),
    checkAdminAccess(),
    (req, res) => {
      const { fileId } = req.params;
      pool.query(
        `SELECT file_path, file_name FROM minutes_of_meetings WHERE id = ?`,
        [fileId],
        (error, result) => {
          if (error) {
            console.log(error);
            res.status(500).json({ success: false, message: error });
            return;
          }
          const file = result[0];
          if (!file?.file_path) {
            return res.sendStatus(404);
          }
          res.download(path.join(__dirname, file.file_path), file.file_name);
        }
      );
    }
  );
};

// Export the router
module.exports = minutesOfMeetingsRouter;
