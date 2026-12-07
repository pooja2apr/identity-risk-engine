
const request = require("supertest");
const app = require("../src/app");

describe("Identity Risk Engine API", () => {
  test("GET /api/health should return successful response", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body.message).toBe(
      "Identity Risk Engine API and MySQL are connected"
    );
  });
});
