# Clinical Trial Portal

The portal has a Next.js client in `client/` and an Express API in `server/`. It uses MongoDB for candidate, staff, site configuration, and audit records.

## Prerequisites

- Node.js 24 with npm
- [MongoDB Community Server 8.0](https://www.mongodb.com/docs/v8.0/administration/install-community/)

## Start a disposable database

In a terminal outside the checkout, start MongoDB with a new data directory. Keep this terminal open while developing or testing.

```sh
mkdir clinical-trial-mongo-data
mongod --dbpath clinical-trial-mongo-data --bind_ip 127.0.0.1 --port 27018
```

Use this database only for synthetic data. **`npm run seed` clears all candidate, site configuration, and audit records in the database named by `MONGODB_URI`.** Check that the URI points to the disposable instance before running it. When finished, stop `mongod` with Ctrl+C and remove the data directory you created.

## Configure the environment

Create `server/.env` with the following local values. Replace the example JWT secret and passwords with local-only values before starting the server.

```dotenv
MONGODB_URI=mongodb://127.0.0.1:27018/clinical_trial_local
PORT=5000
CLIENT_URL=http://localhost:3000
NODE_ENV=development
JWT_SECRET=replace-with-a-local-only-secret
SEED_INVESTIGATOR_PASSWORD=local-investigator-pass
SEED_ADMIN_PASSWORD=local-admin-pass
SEED_AUDITOR_PASSWORD=local-auditor-pass
```

`JWT_EXPIRES_IN` is optional and defaults to `8h`. Leave `SMTP_USER`, `SMTP_PASS`, `SMTP_SERVICE`, and `CONTACT_RECIPIENT` unset for this workflow. Keep environment files local.

Create `client/.env.local` with the following settings. Use `localhost` for both browser-facing URLs so staff session cookies work across the client and API.

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:5000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

## Install, seed, and run

From the repository root, install both sets of dependencies and seed the local database.

```sh
npm --prefix server ci
npm --prefix client ci
npm --prefix server run seed
```

Start the API and client in separate terminals from the repository root.

```sh
npm --prefix server run dev
```

```sh
npm --prefix client run dev -- --hostname localhost
```

Open [the client](http://localhost:3000) or check [API health](http://localhost:5000/health). The seed command creates four demo candidates, a site configuration, and a baseline audit record. When the API starts with an empty users collection, it creates the staff accounts below. Wait for `Default staff accounts seeded` before signing in or running the smoke suite on a fresh database. Changing a `SEED_*_PASSWORD` value does not update an existing account.

| Role | Email | Password variable |
| --- | --- | --- |
| Investigator | `investigator@aura.com` | `SEED_INVESTIGATOR_PASSWORD` |
| Administrator | `administrator@aura.com` | `SEED_ADMIN_PASSWORD` |
| Auditor | `auditor@aura.com` | `SEED_AUDITOR_PASSWORD` |

## Run the API tests

Keep the API running against the disposable database, then run this from the repository root.

```sh
npm --prefix server test
```

The smoke suite uses the investigator and administrator passwords from the server environment. It defaults to `http://localhost:5000`. If you change the API port, set `TEST_API_URL` in `server/.env` to the local API origin, such as `http://localhost:5001`, without `/api`.

## Check screening through audit

1. Open [the screener](http://localhost:3000/screener). Submit a synthetic label such as `Synthetic Candidate 001` and note the assigned record ID. For Cohort B-1, pick a solid tumor diagnosis and fill in the biomarker fields.
2. Sign in as the investigator, open that record, and select **Set Pending**. Enter a reason such as `Synthetic workflow check` and confirm the change.
3. Sign in as the auditor in a separate browser session and open [the audit trail](http://localhost:3000/audit). Filter by the record ID and confirm that the investigator's `UPDATE_STATUS` entry shows `Screening` to `Pending` and the reason you entered.
