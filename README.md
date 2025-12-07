# RuDo Wealth Expense Splitter Backend

A production-ready backend service similar to Splitwise, built for RuDo Wealth. This system allows users to create groups, add shared expenses, split costs among members, track balances, settle payments, and simplify debts.

## 🚀 Features

- **Firebase Authentication**: Secure user authentication using Firebase ID tokens
- **Groups Management**: Create groups, add/remove members, view group details
- **Expense Tracking**: Add expenses with multiple split types (EQUAL, EXACT, PERCENT)
- **Balance Calculation**: Automatic tracking of who owes whom
- **Debt Simplification**: Advanced algorithm to minimize transactions for settling debts (MANDATORY)
- **Settlements**: Record and track payment settlements
- **Push Notifications**: FCM push notifications for important events (optional)

## 📋 Prerequisites

- Node.js >= 18.0.0
- MongoDB (local or MongoDB Atlas)
- Firebase Project with Authentication enabled
- Firebase Admin SDK credentials

## 🛠️ Quick Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```env
PORT=3000
NODE_ENV=development

MONGODB_URI=your-mongodb-connection-string

# Firebase Admin SDK (Required)
FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYour private key here\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com

# OR use service account JSON file (easier)
# FIREBASE_SERVICE_ACCOUNT_PATH=./serviceAccountKey.json

# Optional
FCM_SERVER_KEY=
API_VERSION=v1
```

**Required Credentials:**
- **MongoDB URI**: Get from MongoDB Atlas or use local MongoDB
- **Firebase Credentials**: Get from Firebase Console > Project Settings > Service Accounts > Generate New Private Key

### 3. Run the Application
```bash
npm start
```

Server will start on `http://localhost:3000`

## 🔑 Getting Firebase Token for Testing

Use the provided `get-token.html` file:
1. Open `get-token.html` in your browser
2. Sign in with Firebase credentials
3. Copy the token from the textarea
4. Use in API requests: `Authorization: Bearer <token>`

## 📚 API Documentation

### Base URL
```
http://localhost:3000/api/v1
```

### Authentication
All protected endpoints require Firebase ID token:
```
Authorization: Bearer <firebase-id-token>
```

### Endpoints

#### User
- `GET /api/v1/users/me` - Get current user profile
- `GET /api/v1/users/me/balances` - Get user balances
- `POST /api/v1/users/me/fcm-token` - Update FCM token

#### Groups
- `POST /api/v1/groups` - Create group
- `GET /api/v1/groups` - Get user's groups
- `GET /api/v1/groups/:groupId` - Get group details
- `POST /api/v1/groups/:groupId/members` - Add member (admin only)
- `DELETE /api/v1/groups/:groupId/members/:memberId` - Remove member (admin only)
- `GET /api/v1/groups/:groupId/members` - Get group members

#### Expenses
- `POST /api/v1/expenses` - Create expense
- `GET /api/v1/expenses/group/:groupId` - Get group expenses
- `GET /api/v1/expenses` - Get user expenses
- `GET /api/v1/expenses/:expenseId` - Get expense details
- `PUT /api/v1/expenses/:expenseId` - Update expense (creator/payer only)
- `DELETE /api/v1/expenses/:expenseId` - Delete expense (creator/payer only)

**Split Types:**
- `EQUAL`: Split equally among participants
- `EXACT`: Specify exact amounts (must sum to total)
- `PERCENT`: Split by percentage (must sum to 100%)

#### Balances
- `GET /api/v1/balances` - Get user balances
- `GET /api/v1/balances/group/:groupId` - Get group balances
- `GET /api/v1/balances/simplify?groupId=optional` - Simplify debts (MANDATORY FEATURE)

#### Settlements
- `POST /api/v1/settlements` - Record settlement
- `GET /api/v1/settlements/group/:groupId` - Get group settlements
- `GET /api/v1/settlements` - Get user settlements

## 📝 Examples

### Creating an Expense
```bash
curl -X POST http://localhost:3000/api/v1/expenses \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "description": "Dinner",
    "amount": 1000,
    "paidBy": "user-id",
    "splitType": "EQUAL",
    "participants": [
      { "userId": "user-id-1" },
      { "userId": "user-id-2" }
    ],
    "groupId": "group-id"
  }'
```

### Viewing Balances
```bash
curl -X GET http://localhost:3000/api/v1/users/me/balances \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Debt Simplification Output
```bash
curl -X GET "http://localhost:3000/api/v1/balances/simplify?groupId=GROUP_ID" \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactions": [
      { "from": "user-1", "to": "user-2", "amount": 250.00 },
      { "from": "user-3", "to": "user-2", "amount": 150.00 }
    ],
    "summary": {
      "originalTransactions": 6,
      "simplifiedTransactions": 2,
      "savings": 4,
      "totalAmount": 400.00
    }
  }
}
```

## 🏗️ Project Structure

```
src/
├── config/          # Database, Firebase, constants
├── controllers/     # HTTP request handlers
├── services/        # Business logic
├── repositories/    # Data access layer
├── models/          # MongoDB schemas
├── middleware/      # Auth, error handling
├── routes/          # API routes
└── utils/           # Helpers, logger
```

## 📋 Assumptions

1. Currency: Generic currency, amounts stored as numbers
2. User Creation: Auto-created on first API call with valid Firebase token
3. Balance Precision: Rounded to 2 decimal places
4. Group Creator: Automatically admin, cannot be removed
5. Expense Updates: Old balances reversed, new balances calculated
6. Settlements: Reduce balances but don't delete expense records
7. Debt Simplification: Greedy algorithm, doesn't modify actual balances

## 🚀 Deployment

### Render Deployment
1. Push code to GitHub
2. Create Web Service on Render
3. Set environment variables in Render dashboard
4. Deploy

See `render.yaml` for configuration.

## 📄 License

ISC

---

Built for RuDo Wealth Backend Developer Assignment
