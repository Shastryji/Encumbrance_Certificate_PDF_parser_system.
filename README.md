## Requirements
install Docker and Nodejs and npm


PostgreSQL runs **inside Docker**, not on your system. When you run `docker-compose up -d` in the `db` folder, Docker downloads the Postgres image (if needed) and starts a container. That container exposes port `5432` on your machine. Your NestJS server then connects to `localhost:5432`—so as far as the app is concerned, it’s talking to a normal database. You never install Postgres on Windows; Docker runs it for you.



## Architecture

- **Monorepo-style layout**
  - `server/` — NestJS API (PDF parse, Tamil→English translation, Drizzle ORM, JWT stub auth)
  - `client/` — Next.js + Tailwind + TanStack Table + react-pdf (split view: PDF + table)
  - `db/` — Docker Compose for PostgreSQL (UTF-8 for Tamil)

- **Libraries**
  - **PDF:** `pdf-parse` for text extraction (digitally generated EC PDFs are text-selectable).
  - **Translation:** `google-translate-api-x` (free; for production consider `@google-cloud/translate`).
  - **ORM:** Drizzle with PostgreSQL.
  - **Auth:** Stub only (admin/admin → JWT). Replace with Auth0/Firebase for production.

## Setup & Run

### 1. Database (UTF-8)

You don’t install PostgreSQL on your PC. Docker runs it in a container.

From the project root:

```bash
cd db
docker-compose up -d
```

### 2. Server

```bash
cd server
npm install
cp .env.example .env
# Edit .env if needed (DATABASE_URL, JWT_SECRET)
npm run db:migrate        # runs server/drizzle/0000_init.sql (ensure Docker Postgres is up)
npm run start:dev
```

API: `http://localhost:3001`

- `POST /auth/login` — body: `{ "username": "admin", "password": "admin" }` → returns `{ "access_token": "..." }`
- `POST /upload` — multipart `file` (PDF), header `Authorization: Bearer <token>`
- `GET /transactions?surveyNo=329&buyerName=Nithya` — search (Bearer token required)

### 3. Client

```bash
cd client
npm install
# Optional: set NEXT_PUBLIC_API_URL=http://localhost:3001 in .env.local
npm run dev
```

UI: `http://localhost:3000` — login with **admin / admin**, then upload PDF and use the results table + PDF preview.

### 4. Parser test (Phase 4 checklist)

Before relying on the API, verify PDF extraction:

```bash
cd server
node scripts/test-parse.js ../APP_8400001_TXN_418613175_TMPLT_8400004.pdf
```



## Demo credentials

- **Username:** `admin`
- **Password:** `admin`"# Encumbrance_Certificate_PDF_parser_system." 
"# Encumbrance_Certificate_PDF_parser_system." 
"# Encumbrance_Certificate_PDF_parser_system." 
