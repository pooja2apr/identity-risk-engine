const express = require("express");
const router = express.Router();

const db = require("../config/db");
router.get("/summary", async (req, res) => {
  try {
    const [summary] = await db.query(`
      SELECT
        COUNT(*) AS total_assessments,
        SUM(decision = 'ALLOW') AS allow_count,
        SUM(decision = 'CHALLENGE') AS challenge_count,
        SUM(decision = 'BLOCK') AS block_count,
        ROUND(AVG(risk_score), 2) AS average_risk_score
      FROM risk_assessments
    `);

    res.json({
      status: "success",
      summary: {
  total_assessments: Number(summary[0].total_assessments),
  allow_count: Number(summary[0].allow_count),
  challenge_count: Number(summary[0].challenge_count),
  block_count: Number(summary[0].block_count),
  average_risk_score: Number(summary[0].average_risk_score),
},
    });
  } catch (error) {
    console.error("Error fetching risk summary:", error);

    res.status(500).json({
      status: "error",
      message: "Failed to fetch risk summary",
    });
  }
});
router.get("/", async (req, res) => {
  const { decision } = req.query;
  const userId = req.query.user_id;
  const limit = Number(req.query.limit || 20);
const offset = Number(req.query.offset || 0);

if (
  !Number.isInteger(limit) ||
  limit < 1 ||
  limit > 100 ||
  !Number.isInteger(offset) ||
  offset < 0
) {
  return res.status(400).json({
    status: "error",
    message: "limit must be 1-100 and offset must be 0 or greater",
  });
}

  const allowedDecisions = ["ALLOW", "CHALLENGE", "BLOCK"];

  if (decision && !allowedDecisions.includes(decision)) {
    return res.status(400).json({
      status: "error",
      message: "Invalid decision filter. Use ALLOW, CHALLENGE, or BLOCK",
    });
  }

  if (
    userId &&
    (!Number.isInteger(Number(userId)) || Number(userId) <= 0)
  ) {
    return res.status(400).json({
      status: "error",
      message: "user_id must be a positive integer",
    });
  }

  const conditions = [];
  const params = [];

  if (decision) {
    conditions.push("ra.decision = ?");
    params.push(decision);
  }

  if (userId) {
    conditions.push("le.user_id = ?");
    params.push(Number(userId));
  }

  const whereClause = conditions.length
    ? `WHERE ${conditions.join(" AND ")}`
    : "";

  const query = `
    SELECT
        ra.id AS assessment_id,
        ra.risk_score,
        ra.decision,
        ra.reasons,
        ra.assessed_at,
        le.id AS event_id,
        le.login_location,
        le.device_known,
        le.failed_attempts,
        le.login_hour,
        u.full_name,
        u.email,
        u.normal_location
    FROM risk_assessments ra
    JOIN login_events le
        ON ra.login_event_id = le.id
    JOIN users u
        ON le.user_id = u.id
    ${whereClause}
    ORDER BY ra.assessed_at DESC
    LIMIT ? OFFSET ?
  `;

  try {
    params.push(limit, offset);
    const [assessments] = await db.query(query, params);

    res.json({
      status: "success",
      count: assessments.length,
      assessments,
    });
  } catch (error) {
    console.error("Failed to retrieve assessments:", error.message);

    res.status(500).json({
      status: "error",
      message: "Could not retrieve assessment history",
    });
  }
});

module.exports = router;