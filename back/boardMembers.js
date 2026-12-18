const { eq, getTableColumns, sql } = require("drizzle-orm");
const db = require("./db");
const { boardMembers } = require("./schemas/boardMembersSchema");
const { member } = require("./schemas/memberSchema");
const checkAdminAccess = require("./authAdminRoleMiddleware");

/** @typedef {import("../api/openapi").operations} Operations */
/** @typedef {Operations["listBoardMembers"]["responses"][200]["content"]["application/json"]} BoardMembersResponse */
/** @typedef {Operations["createBoardMember"]["requestBody"]["content"]["application/json"]} BoardMemberInput */
/** @typedef {Operations["updateBoardMember"]["parameters"]["path"]["id"]} BoardMemberId */

/**
 * @param {unknown} body
 * @returns {BoardMemberInput | null}
 */
function parseInput(body) {
  if (!body || typeof body !== "object" || !("member_id" in body) || !("position" in body)) return null;
  const { member_id, position } = body;
  if (typeof member_id !== "number" || !Number.isInteger(member_id) || member_id < -2147483648 || member_id > 2147483647) return null;
  if (position !== null && (typeof position !== "string" || [...position].length > 256)) return null;
  return { member_id, position };
}

/**
 * @param {string} value
 * @returns {BoardMemberId | null}
 */
function parseId(value) {
  const id = Number(value);
  return /^-?\d+$/.test(value) && Number.isSafeInteger(id) ? id : null;
}

function queryFailed(res, error) {
  console.error(error);
  /** @satisfies {Operations["listBoardMembers"]["responses"][500]["content"]["application/json"]} */
  const body = { success: false, message: "Database query failed" };
  res.status(500).json(body);
}

/** @satisfies {Operations["createBoardMember"]["responses"][200]["content"]["application/json"]} */
const saved = { success: true };

module.exports = function boardMembersRouter(app, passport) {
  const admin = [passport.authenticate("jwt", { session: false }), checkAdminAccess()];

  app.get("/boardMembers/", async (req, res) => {
    try {
      const photoPreview = sql`CONVERT(${member.photo_preview} USING utf8)`
        .mapWith(/** @param {string | null} value */ (value) => value);
      /** @satisfies {BoardMembersResponse} */
      const body = await db.select({
        ...getTableColumns(boardMembers),
        fio: member.fio,
        tel_1: member.tel_1,
        memb_email: member.memb_email,
        photo_preview: photoPreview,
      }).from(boardMembers).leftJoin(member, eq(member.id, boardMembers.member_id));
      res.json(body);
    } catch (error) {
      queryFailed(res, error);
    }
  });

  app.put("/boardMembers", ...admin, async (req, res) => {
    const input = parseInput(req.body);
    if (!input) return res.sendStatus(400);
    try {
      await db.insert(boardMembers).values(input);
      res.json(saved);
    } catch (error) {
      queryFailed(res, error);
    }
  });

  app.post("/boardMembers/:id", ...admin, async (req, res) => {
    const id = parseId(req.params.id);
    const input = parseInput(req.body);
    if (id === null || !input) return res.sendStatus(400);
    try {
      await db.update(boardMembers)
        .set({ ...input, updated_date: sql`CURRENT_TIMESTAMP` })
        .where(eq(boardMembers.id, id));
      res.json(saved);
    } catch (error) {
      queryFailed(res, error);
    }
  });

  app.delete("/boardMembers/:id", ...admin, async (req, res) => {
    const id = parseId(req.params.id);
    if (id === null) return res.sendStatus(400);
    try {
      await db.delete(boardMembers).where(eq(boardMembers.id, id));
      res.json(saved);
    } catch (error) {
      queryFailed(res, error);
    }
  });
};
