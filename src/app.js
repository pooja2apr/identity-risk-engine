
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const usersRouter = require("./routes/users");
const loginEventsRouter = require("./routes/loginEvents");
const assessmentsRouter = require("./routes/assessments");

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/users", usersRouter);
app.use("/api/login-events", loginEventsRouter);
app.use("/api/assessments", assessmentsRouter);

app.get("/api/health", async (req, res) => {
  try {
    await db.query("SELECT 1");

    res.json({
      status: "success",
      message: "Identity Risk Engine API and MySQL are connected",
    });
  } catch (error) {
    console.error("Database connection failed:", error.message);

    res.status(500).json({
      status: "error",
      message: "API is running, but the database connection failed",
    });
  }
});

module.exports = app;
