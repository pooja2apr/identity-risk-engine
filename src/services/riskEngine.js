function assessLoginRisk(loginEvent, user) {
  let riskScore = 0;
  const reasons = [];

  if (loginEvent.login_location !== user.normal_location) {
    riskScore += 40;
    reasons.push("Login location differs from the user's normal location");
  }

  if (!loginEvent.device_known) {
    riskScore += 25;
    reasons.push("Device is not recognized");
  }

  if (loginEvent.failed_attempts >= 3) {
    riskScore += 25;
    reasons.push("Three or more failed attempts");
  }

  if (loginEvent.login_hour >= 22 || loginEvent.login_hour < 6) {
    riskScore += 10;
    reasons.push("Login occurred during unusual hours");
  }

  riskScore = Math.min(riskScore, 100);

  let decision;

  if (riskScore >= 60) {
    decision = "BLOCK";
  } else if (riskScore >= 30) {
    decision = "CHALLENGE";
  } else {
    decision = "ALLOW";
  }

  return {
    risk_score: riskScore,
    decision,
    reasons,
  };
}

module.exports = { assessLoginRisk };