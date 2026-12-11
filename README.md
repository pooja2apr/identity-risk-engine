# Identity Risk Engine

A backend-first Identity and Access Management (IAM) project built with Node.js, Express.js and MySQL.

The Identity Risk Engine evaluates simulated login events using a rule-based risk scoring system and recommends an action: **ALLOW**, **CHALLENGE**, or **BLOCK**.

## Features

- Login event ingestion through REST APIs
- Rule-based login risk assessment
- Risk scoring with a maximum score of 100
- ALLOW, CHALLENGE and BLOCK decisions
- Storage of login events and risk assessments in MySQL
- Transaction handling to maintain database consistency
- Assessment history with filtering and pagination
- Risk assessment summary statistics
- Input validation and API error handling
- Automated tests using Jest and Supertest

## Technology Stack

- **Runtime:** Node.js
- **Backend:** Express.js
- **Database:** MySQL
- **Database driver:** mysql2
- **Testing:** Jest and Supertest
- **API testing:** Postman

## Architecture

The application follows a simple layered backend architecture:

```text
Client / Postman
       |
       v
Express REST API
       |
       v
Route Handlers
       |
       +-------------------+
       |                   |
       v                   v
Risk Engine           MySQL Database
       |                   |
       v                   v
Risk Assessment      Login Events
Decision             Risk Assessments
```

### Login Risk Assessment Flow

1. The client submits a login event.
2. The API validates the request data.
3. The system retrieves the user's normal login location.
4. The risk engine calculates a risk score.
5. The system determines the recommended decision.
6. The login event and its assessment are stored in a database transaction.
7. The API returns the assessment result.

## Risk Scoring Logic

The risk engine evaluates four conditions:

| Risk factor | Score |
|---|---:|
| Login from an unusual location | +40 |
| Unrecognized device | +25 |
| Three or more failed attempts | +25 |
| Login during unusual hours (10 PM–5:59 AM) | +10 |

The total risk score is capped at 100.

### Decision Thresholds

| Risk score | Decision |
|---|---|
| 0–29 | ALLOW |
| 30–59 | CHALLENGE |
| 60–100 | BLOCK |

These are illustrative rules for this project, not universal security standards.

## Project Structure

```text
identity-risk-engine/
│
├── src/
│   ├── config/
│   │   └── db.js
│   ├── routes/
│   │   ├── assessments.js
│   │   ├── loginEvents.js
│   │   └── users.js
│   ├── services/
│   │   └── riskEngine.js
│   ├── app.js
│   └── server.js
│
├── tests/
│   ├── api.test.js
│   ├── assessments.test.js
│   ├── loginEvents.test.js
│   ├── riskEngine.test.js
│   └── setup.js
│
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Database Setup

Create the MySQL database and tables using the SQL scripts provided in the `database` directory.

### 1. Create the database and tables

Run the following script in MySQL Workbench:

```sql
SOURCE path/to/identity-risk-engine/database/schema.sql;
```

Alternatively, open `database/schema.sql` in MySQL Workbench and execute the script.

This creates:

- `users`
- `login_events`
- `risk_assessments`

All tables use the InnoDB storage engine and include the required primary and foreign key constraints.

### 2. Insert demo users

Execute `database/seed.sql` in MySQL Workbench.

The script inserts three fictional users:

| Name | Email | Department | Normal location |
|---|---|---|---|
| Alice Sharma | alice@example.com | Finance | Pune |
| Rahul Mehta | rahul@example.com | Engineering | Mumbai |
| Neha Singh | neha@example.com | HR | Pune |

The seed script uses `INSERT IGNORE` to avoid duplicate-email errors when run more than once.

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

Update the database credentials to match your local MySQL configuration.

**Note:** Never commit your actual `.env` file or database credentials to GitHub.
## Installation

Clone the repository:

```bash
git clone <your-github-repository-url>
```

Navigate into the project:

```bash
cd identity-risk-engine
```

Install dependencies:

```bash
npm install
```

Configure your `.env` file with your MySQL credentials.

Start the application:

```bash
npm run dev
```

The backend runs on port 5000 by default.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | Check API and database health |
| GET | `/api/users` | Retrieve users |
| POST | `/api/login-events` | Submit and assess a login event |
| GET | `/api/assessments` | Retrieve assessment history |
| GET | `/api/assessments/summary` | Retrieve assessment statistics |

### Submit a Login Event

**POST** `/api/login-events`

Example request:

```json
{
  "user_id": 1,
  "login_location": "Mumbai",
  "device_known": false,
  "failed_attempts": 3,
  "login_hour": 23
}
```

Example assessment result:

```json
{
  "risk_score": 100,
  "decision": "BLOCK",
  "reasons": [
    "Login location differs from normal location",
    "Device is not recognized",
    "Multiple failed login attempts",
    "Login occurred during unusual hours"
  ]
}
```

The API response also includes the event ID and request status.

### Retrieve Assessment History

**GET** `/api/assessments`

Optional query parameters:

- `decision`: ALLOW, CHALLENGE or BLOCK
- `user_id`: Filter by user
- `limit`: Number of records to retrieve
- `offset`: Number of records to skip

Example:

```text
/api/assessments?decision=BLOCK&limit=10&offset=0
```

### Retrieve Assessment Summary

**GET** `/api/assessments/summary`

Returns aggregate statistics, including:

- Total assessments
- ALLOW count
- CHALLENGE count
- BLOCK count
- Average risk score

## Transaction Handling

The login event API uses MySQL transactions to ensure that the login event and its risk assessment are stored together.

- `beginTransaction()` starts the transaction.
- `commit()` saves both records after successful inserts.
- `rollback()` reverses the changes if an operation fails.

Both successful and failed transaction scenarios have been tested.

## Automated Testing

Run the test suite:

```bash
npm test
```

The test coverage includes:

- Risk scoring and decision thresholds
- Risk score capping
- API health checks
- Login event validation
- User existence validation
- Successful login event assessment
- Assessment history and filtering
- Pagination
- Assessment summary
- API error responses

**Current test status:** 16 tests passing across 4 test suites.

## Postman API Collection

A Postman collection is included in the `postman` directory to make it easy to test the Identity Risk Engine APIs.

### Import the collection

1. Open Postman.
2. Click **Import**.
3. Select `postman/Identity-Risk-Engine-API.postman_collection.json`.
4. Import the collection.

### Run the API

Start the backend server:

```bash
npm run dev
```

The API runs locally at:

`http://localhost:5000`

Make sure MySQL is running and the database is configured before sending requests.

### Included API requests

The collection includes requests for:

- Health check
- Retrieve users
- Submit login events
- Retrieve assessment history
- Filter assessments by decision
- Filter assessments by user
- Retrieve assessment summary
- Paginated assessment history

The login-event request includes a sample high-risk scenario that demonstrates how the engine calculates risk and returns an ALLOW, CHALLENGE, or BLOCK recommendation.

## Architecture

```mermaid
flowchart TD
    A[Simulated Login Event] --> B[Node.js + Express API]
    B --> C[Risk Assessment Engine]
    C --> D[Calculate Risk Score]
    D --> E[MySQL Database]
    E --> F[Risk Decision]
    F --> G[ALLOW]
    F --> H[CHALLENGE]
    F --> I[BLOCK]

## Important Scope and Limitations

This project currently evaluates simulated login events submitted through its REST API.

It does not directly monitor live authentication activity, identify actual attackers, or block real user authentication sessions.

The ALLOW, CHALLENGE and BLOCK values are recommended outcomes from the risk engine. Enforcing these decisions in a real authentication flow would require integration with an Identity Provider or application authentication layer.

## Future Enhancements

- Integration with an Identity Provider such as Keycloak or Okta
- Real-time authentication event ingestion
- Configurable risk rules
- Additional risk signals and contextual analysis
- A dashboard for visualizing risk assessments

## Author

**Pooja Verma**

IAM | Backend Development | Identity Security
