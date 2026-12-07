
const request = require("supertest");
const app = require("../src/app");

describe("POST /api/login-events", () => {

  test("should reject a login event with missing required fields", async () => {
    const response = await request(app)
      .post("/api/login-events")
      .send({
        user_id: 1,
        login_location: "Pune",
      });

    expect(response.statusCode).toBe(400);
    expect(response.body.status).toBe("error");
  });

  test("should reject a login event for a nonexistent user", async () => {
    const response = await request(app)
      .post("/api/login-events")
      .send({
        user_id: 999999,
        login_location: "Pune",
        device_known: true,
        failed_attempts: 0,
        login_hour: 10,
      });

    expect(response.statusCode).toBe(404);
    expect(response.body.status).toBe("error");
  });

  test("should successfully assess a valid login event", async () => {
    const response = await request(app)
      .post("/api/login-events")
      .send({
        user_id: 1,
        login_location: "Pune",
        device_known: true,
        failed_attempts: 0,
        login_hour: 10,
      });

    expect(response.statusCode).toBe(201);
    expect(response.body.status).toBe("success");
    expect(response.body).toHaveProperty("event_id");
    expect(response.body.assessment.risk_score).toBe(0);
    expect(response.body.assessment.decision).toBe("ALLOW");
    expect(response.body.assessment.reasons).toHaveLength(0);
  });

});
