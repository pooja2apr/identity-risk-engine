const express = require("express");
const router = express.Router();

const db = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const [users] = await db.query(
      `SELECT id, email, full_name, department, normal_location, account_status
       FROM users
       ORDER BY id`
    );

    res.json({
      status: "success",
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Failed to retrieve users:", error.message);

    res.status(500).json({
      status: "error",
      message: "Could not retrieve users",
    });
  }
});

module.exports = router;