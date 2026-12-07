
const request = require("supertest");
const app = require("../src/app");

describe("GET /api/assessments", () => {

  test("should successfully retrieve assessment history", async () => {
    const response = await request(app)
      .get("/api/assessments");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");
    expect(response.body).toHaveProperty("assessments");
    expect(Array.isArray(response.body.assessments)).toBe(true);
  });

  test("should filter assessments by decision", async () => {
    const response = await request(app)
      .get("/api/assessments?decision=ALLOW");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");

    response.body.assessments.forEach((assessment) => {
      expect(assessment.decision).toBe("ALLOW");
    });
  });

  test("should reject an invalid decision filter", async () => {
    const response = await request(app)
      .get("/api/assessments?decision=INVALID");

    expect(response.statusCode).toBe(400);
    expect(response.body.status).toBe("error");
  });

});

test("should filter assessments by user ID", async () => {
  const response = await request(app)
    .get("/api/assessments?user_id=1");

  expect(response.statusCode).toBe(200);
  expect(response.body.status).toBe("success");

  response.body.assessments.forEach((assessment) => {
    expect(assessment.email).toBe("alice@example.com");
  });
});

test("should support pagination using limit and offset", async () => {
  const firstPage = await request(app)
    .get("/api/assessments?limit=2&offset=0");

  const secondPage = await request(app)
    .get("/api/assessments?limit=2&offset=2");

  expect(firstPage.statusCode).toBe(200);
  expect(secondPage.statusCode).toBe(200);

  expect(firstPage.body.assessments.length).toBeLessThanOrEqual(2);
  expect(secondPage.body.assessments.length).toBeLessThanOrEqual(2);

  const firstPageIds = firstPage.body.assessments.map(
    (item) => item.assessment_id
  );

  const secondPageIds = secondPage.body.assessments.map(
    (item) => item.assessment_id
  );

  secondPageIds.forEach((id) => {
    expect(firstPageIds).not.toContain(id);
  });
});

test("should reject invalid pagination values", async () => {
  const response = await request(app)
    .get("/api/assessments?limit=101");

  expect(response.statusCode).toBe(400);
  expect(response.body.status).toBe("error");
});



describe("GET /api/assessments/summary", () => {
  test("should return risk assessment summary", async () => {
    const response = await request(app)
      .get("/api/assessments/summary");

    expect(response.statusCode).toBe(200);
    expect(response.body.status).toBe("success");

    expect(response.body.summary).toHaveProperty("total_assessments");
    expect(response.body.summary).toHaveProperty("allow_count");
    expect(response.body.summary).toHaveProperty("challenge_count");
    expect(response.body.summary).toHaveProperty("block_count");
    expect(response.body.summary).toHaveProperty("average_risk_score");
  });
});

