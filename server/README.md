# Banking System Server

This is an example Node.js server for the Banking System demo.

## Setup
1. Install dependencies:
   ```bash
   cd server
   npm install
   ```
2. Copy `.env.example` to `.env` and update your database credentials.
3. Start the server:
   ```bash
   npm start
   ```

## Endpoints
- `GET /api/accounts`
- `POST /api/accounts`
- `DELETE /api/accounts/:id`
- `GET /api/bills`
- `POST /api/transfer`
- `POST /api/pay-bill`
