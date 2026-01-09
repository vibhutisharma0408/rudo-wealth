# RuDo Wealth Expense Splitter Backend

A robust, TypeScript-based backend service for expense splitting, similar to Splitwise. Built with Node.js, Express, PostgreSQL, and Sequelize, featuring Firebase Authentication, automated debt simplification, and comprehensive API documentation.

## 🚀 Features

- **Authentication**: Secure user authentication via Firebase ID tokens.
- **Group Management**: Create and manage groups, add/remove members.
- **Expense Tracking**: Record expenses with flexible split options:
  - `EQUAL`: Split equally among participants.
  - `EXACT`: Specify exact amounts for each person.
  - `PERCENT`: Split by percentage allocation.
- **Balance Tracking**: Real-time tracking of individual and group balances.
- **Debt Simplification**: An advanced algorithm to minimize the number of transactions required to settle debts within a group.
- **Settlements**: Record payments to settle outstanding balances.
- **Notifications**: Integration with Firebase Cloud Messaging (FCM) for push notifications.
- **Documentation**: Interactive API documentation via Swagger UI.
- **Validation**: Strict request validation using Zod.
- **Security**: Rate limiting, Helmet security headers, and CORS configuration.

## 🛠️ Tech Stack

- **Runtime**: Node.js (>= 18.0.0)
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Sequelize
- **Authentication**: Firebase Admin SDK
- **Validation**: Zod
- **Testing**: Jest & Supertest
- **Containerization**: Docker & Docker Compose

## 📋 Prerequisites

- Node.js >= 18.0.0
- PostgreSQL (Local or Cloud)
- Firebase Project (for Authentication)

## ⚙️ Setup & Installation

### 1. Clone the Repository

```bash
git clone https://github.com/vibhutisharma0408/rudo-wealth.git
cd rudo-wealth
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory based on `.env.example`:

```env
PORT=3000
NODE_ENV=development
API_VERSION=v1

# Database Configuration
DATABASE_URL=postgres://username:password@localhost:5432/rudowealth

# Firebase Configuration
# Option 1: Service Account Path (Recommended for local dev)
# FIREBASE_SERVICE_ACCOUNT_PATH=./service-account.json

# Option 2: Environment Variables (Recommended for production)
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=your-client-email@your-project.iam.gserviceaccount.com

# Optional
FCM_SERVER_KEY=your-fcm-server-key
```

### 4. Database Setup

Ensure your PostgreSQL server is running and create the database:

```sql
CREATE DATABASE rudowealth;
```

_Note: Sequelize will automatically create the necessary tables on the first application run._

### 5. Run the Application

**Development Mode:**

```bash
npm run dev
```

**Production Build:**

```bash
npm run build
npm start
```

**Using Docker:**

```bash
docker-compose up --build
```

## 📚 API Documentation

Once the server is running, you can access the interactive Swagger API documentation at:

**[http://localhost:3000/api-docs](http://localhost:3000/api-docs)**

### Key Endpoints

#### User

- `GET /api/v1/users/me` - Get current user profile
- `GET /api/v1/users/me/balances` - Get user balances
- `POST /api/v1/users/me/fcm-token` - Update FCM token

#### Groups

- `POST /api/v1/groups` - Create a new group
- `GET /api/v1/groups` - List user's groups
- `GET /api/v1/groups/:groupId` - Get group details
- `POST /api/v1/groups/:groupId/members` - Add member to group

#### Expenses

- `POST /api/v1/expenses` - Create an expense
- `GET /api/v1/expenses/group/:groupId` - List group expenses
- `PUT /api/v1/expenses/:expenseId` - Update an expense

#### Balances & Settlements

- `GET /api/v1/balances/simplify?groupId=:groupId` - Get simplified debt transactions
- `POST /api/v1/settlements` - Record a settlement payment

## 🧪 Testing

Run the test suite using Jest:

```bash
npm test
```

## 🔑 Getting a Firebase Token (For Testing)

1.  Open `get-token.html` in your browser.
2.  Sign in using your Firebase project credentials.
3.  Copy the ID Token generated.
4.  Use this token in the `Authorization` header for API requests:
    ```
    Authorization: Bearer <your-token>
    ```

## 🏗️ Project Structure

```
src/
├── config/          # Configuration (Env, DB, Firebase, Swagger)
├── controllers/     # Request handlers
├── middleware/      # Auth, Validation, Rate Limiting, Error Handling
├── models/          # Sequelize Models
├── repositories/    # Data Access Layer
├── routes/          # Route definitions
├── services/        # Business Logic
├── utils/           # Helper functions & Logger
├── __tests__/       # Test files
└── server.ts        # Application entry point
```

## 📄 License

ISC

---

Built for RuDo Wealth Backend Developer Assignment
