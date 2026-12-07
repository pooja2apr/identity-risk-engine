
const express = require("express");
const router = express.Router();

const { assessLoginRisk } = require("../services/riskEngine");
const db = require("../config/db");

router.post("/", async (req, res) => {
  const {
    user_id,
    login_location,
    device_known,
    failed_attempts,
    login_hour,
  } = req.body;

  // Validate request data
  if (
    !Number.isInteger(user_id) ||
    typeof login_location !== "string" ||
    login_location.trim() === "" ||
    typeof device_known !== "boolean" ||
    !Number.isInteger(failed_attempts) ||
    failed_attempts < 0 ||
    !Number.isInteger(login_hour) ||
    login_hour < 0 ||
    login_hour > 23
  ) {
    return res.status(400).json({
      status: "error",
      message: "Invalid login event data",
    });
  }

  let connection;

  try {
    // Get a dedicated database connection
    connection = await db.getConnection();

    // Start transaction
    await connection.beginTransaction();

    // Find user
    const [users] = await connection.query(
      `SELECT id, normal_location
       FROM users
       WHERE id = ?`,
      [user_id]
    );

    if (users.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        status: "error",
        message: "User not found",
      });
    }

    const user = users[0];

    const loginEvent = {
      login_location: login_location.trim(),
      device_known,
      failed_attempts,
      login_hour,
    };

    // Calculate risk
    const assessment = assessLoginRisk(loginEvent, user);

    // Insert login event
    const [result] = await connection.query(
      `INSERT INTO login_events
        (user_id, login_location, device_known, failed_attempts, login_hour)
       VALUES (?, ?, ?, ?, ?)`,
      [
        user_id,
        loginEvent.login_location,
        device_known,
        failed_attempts,
        login_hour,
      ]
    );

    // Insert risk assessment

    await connection.query(
      `INSERT INTO risk_assessments
        (login_event_id, risk_score, decision, reasons)
       VALUES (?, ?, ?, ?)`,
      [
        result.insertId,
        assessment.risk_score,
        assessment.decision,
        JSON.stringify(assessment.reasons),
      ]
    );

    // Commit both inserts
    await connection.commit();

    res.status(201).json({
      status: "success",
      message: "Login event recorded and assessed",
      event_id: result.insertId,
      assessment,
    });
  } catch (error) {
    // Undo changes if anything fails
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error("Rollback failed:", rollbackError.message);
      }
    }

    console.error("Failed to record login event:", error.message);

    res.status(500).json({
      status: "error",
      message: "Could not record and assess login event",
    });
  } finally {
    // Release database connection
    if (connection) {
      connection.release();
    }
  }
});

module.exports = router;
