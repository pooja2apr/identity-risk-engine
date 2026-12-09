
USE identity_risk_engine;

INSERT IGNORE INTO users
    (email, full_name, department, normal_location, account_status)
VALUES
    ('alice@example.com', 'Alice Sharma', 'Finance', 'Pune', 'ACTIVE'),
    ('rahul@example.com', 'Rahul Mehta', 'Engineering', 'Mumbai', 'ACTIVE'),
    ('neha@example.com', 'Neha Singh', 'HR', 'Pune', 'ACTIVE');
