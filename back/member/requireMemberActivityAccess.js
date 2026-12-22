function requireMemberActivityAccess(req, res, next) {
  const param = req.params.memberId ?? req.params.id;
  const memberId = Number(param);
  if (!/^\d+$/.test(param) || !Number.isSafeInteger(memberId) || memberId <= 0) {
    return res.sendStatus(400);
  }

  if (req.user.user_role !== "ADMIN_ROLE" && Number(req.user.user_member_id) !== memberId) {
    return res.sendStatus(403);
  }

  res.set("Cache-Control", "private, no-store");
  next();
}

module.exports = requireMemberActivityAccess;
