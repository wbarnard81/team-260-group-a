# team-260-group-a

A small online shop: a Vue front end (`client/`) and an Express API on
PostgreSQL (`server/`).

## Run the API

Needs Node.js 22.13 or newer and a PostgreSQL database.

```sh
cd server
npm install
cp .env.example .env   # then fill it in
npm start
```

The tables are created when the app starts. `/health` answers `ok` while the
database can be reached.

| Variable | |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (required) |
| `TOKEN_SECRET` | Signs the login tokens: any long random text (required) |
| `PORT` | Defaults to 3000 |

`npm test` runs the tests against `TEST_DATABASE_URL`, and **empties that
database**.

Anyone can see the products; adding, changing and deleting them needs a login.
Any registered person can log in and do that.

## Run the front end

With the API running:

```sh
cd client
npm install
npm run dev
```

Then open the address it prints. The front end calls the API on its own
address (`/api`); Vite passes those calls on to `http://localhost:3000`, or to
`API_URL` if that is set. `npm run build` puts the finished site in
`client/dist`, and `npm run lint` checks the code.
