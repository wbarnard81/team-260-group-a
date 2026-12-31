# team-260-group-a

A small online shop: a Vue 3 front end (`client/`), an Express API (`server/`)
and a PostgreSQL database. It runs as one app: Express serves the built front
end and the API on the same address.

Anyone can see the products; adding, changing and deleting them needs a login.
Anyone can register, and `isAdmin` isn't used yet, so treat this as a test app
and not as a real shop.

## Run it

Needs Node.js 22.13 or newer and a PostgreSQL database. In the top folder:

```sh
npm install
cp server/.env.example server/.env   # then fill it in
npm run build
npm start
```

Then open http://localhost:3000. The first start creates the tables and three
sample products.

| Variable | |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (required) |
| `TOKEN_SECRET` | Signs the login tokens: any long random text, for example from `openssl rand -hex 32` (required) |
| `SHOP_NAME` | The name shown on every page. Defaults to "Name Not Set" |
| `PORT` | Defaults to 3000 |

`/health` answers `ok`, or 503 when the database can't be reached.

## Deploy to Pushstack

The app doesn't start without a database and `TOKEN_SECRET`, so set both up
before the first deploy:

1. Create a project for this repository and the branch to deploy. Pushstack
   finds the build command in the top `package.json`. `railpack.json` starts
   Node directly, because behind `npm start` the app is cut off when a new
   version replaces it, instead of finishing its requests.
2. Create a database for the project and link it. That sets `DATABASE_URL`.
3. Add `TOKEN_SECRET` as an environment variable. It isn't needed while
   building.
   `SHOP_NAME` is optional. It is read while the app runs, so changing it needs
   a restart but no new build.
4. Deploy, or push to the branch.

Pushstack sets `PORT` itself. Changing `TOKEN_SECRET` logs everyone out.

## Change it

Run the API and the front end next to each other, each in its own terminal:

```sh
npm run dev:api
npm run dev:client
```

Open the address the second one prints. It shows changes at once, and passes
calls to `/api` on to `http://localhost:3000`, or to `API_URL` if that is set.

- `npm test` runs the API tests against `TEST_DATABASE_URL`, and **empties that
  database**.
- `npm run lint` checks the front end's code.
