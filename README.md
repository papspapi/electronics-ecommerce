# Electronics E-commerce (Backend)

This repository contains a Node.js/Express backend for an electronics e-commerce web app.

**Contents**
- `backend/` — Node.js API server (contains `package.json`, `server.js`, controllers, models, routes)
- `database/` — SQL schema/dump (`electronics_ecommerce.sql`)

**Prerequisites**
- Node.js (16+) and npm
- MySQL server (or compatible) for the provided SQL dump

**Quick Start (recommended)**
1. Install backend dependencies and start in development mode:

   ```powershell
   cd backend
   npm install
   npm run dev   # uses nodemon
   ```

2. Or from the repository root (root `package.json` forwards to `backend`):

   ```powershell
   npm run install-backend
   npm run dev
   # or run once
   npm start
   ```

**Environment variables**
Create a `.env` in `backend/` (the backend reads `process.env`) with values like:

```
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_db_password
DB_NAME=electronics_ecommerce
JWT_SECRET=your_jwt_secret
```

**Database import**
Import the SQL file located at `database/electronics_ecommerce.sql` into your MySQL server. Example (PowerShell):

```powershell
# from project root
mysql -u root -p electronics_ecommerce < .\database\electronics_ecommerce.sql
```

Adjust the command for your MySQL setup (host, port, user, password).

**Uploads / Static Files**
- The backend expects an `uploads/` directory (see `backend/uploads/`) for product images. Ensure the folder exists and is writable by the server process.

**Troubleshooting**
- `npm start` failing at repository root with ENOENT: run `npm run dev` from `backend/`, or use the root helper scripts shown above.
- If port is in use, set a different `PORT` in `.env`.

**Next steps I can do for you**
- Add a `./.env.example` file with the variables above
- Add a short `CONTRIBUTING.md` or scripts for DB migrations
- Commit the new `README.md` and create a branch/PR

If you want any of those, tell me which and I'll proceed.
# five_core_tech_Electronic_Ecommerce_webapp
Electronic E-commerce web application
