
const { assessLoginRisk } = require("../src/services/riskEngine");

describe("Identity Risk Engine", () => {

  test("should ALLOW a normal login", () => {
    const loginEvent = {
      login_location: "Pune",
      device_known: true,
      failed_attempts: 0,
      login_hour: 10,
    };

    const user = {
      normal_location: "Pune",
    };

    const result = assessLoginRisk(loginEvent, user);

    expect(result.risk_score).toBe(0);
    expect(result.decision).toBe("ALLOW");
    expect(result.reasons).toHaveLength(0);
  });

});


test("should CHALLENGE a login from an unusual location", () => {
  const loginEvent = {
    login_location: "Mumbai",
    device_known: true,
    failed_attempts: 0,
    login_hour: 10,
  };

  const user = {
    normal_location: "Pune",
  };

  const result = assessLoginRisk(loginEvent, user);

  expect(result.risk_score).toBe(40);
  expect(result.decision).toBe("CHALLENGE");
  expect(result.reasons).toHaveLength(1);
});

test("should BLOCK a highly suspicious login", () => {
  const loginEvent = {
    login_location: "Mumbai",
    device_known: false,
    failed_attempts: 3,
    login_hour: 23,
  };

  const user = {
    normal_location: "Pune",
  };

  const result = assessLoginRisk(loginEvent, user);

  expect(result.risk_score).toBe(100);
  expect(result.decision).toBe("BLOCK");
  expect(result.reasons).toHaveLength(4);
});

test("should BLOCK when risk score reaches 60", () => {
  const loginEvent = {
    login_location: "Mumbai",
    device_known: false,
    failed_attempts: 0,
    login_hour: 10,
  };

  const user = {
    normal_location: "Pune",
  };

  const result = assessLoginRisk(loginEvent, user);

  expect(result.risk_score).toBe(65);
  expect(result.decision).toBe("BLOCK");
});


test("should never return a risk score above 100", () => {
  const loginEvent = {
    login_location: "Mumbai",
    device_known: false,
    failed_attempts: 10,
    login_hour: 23,
  };

  const user = {
    normal_location: "Pune",
  };

  const result = assessLoginRisk(loginEvent, user);

  expect(result.risk_score).toBeLessThanOrEqual(100);
  expect(result.risk_score).toBe(100);
  expect(result.decision).toBe("BLOCK");
});

