# SIP Tests (POC)

Local proof of concept for The Second Income Project's shareable tests. See `PLAN.md` for the flow and the task list.

## Run it

```
npm install
npm run dev
```

Open http://localhost:3100

- `/` home with all tests
- `/my-year` My Year on LinkedIn (promotes the LinkedIn Marathon)
- `/my-year/me/<id>` your result (only opens in the browser you took the test in)
- `/my-year/f/<code>` the link friends answer

## Where things live

- `lib/myYear.ts`: every question, persona, slide line and the 3 moves. **All copy is a draft, edit here.** The Marathon link is `MARATHON.url` (placeholder).
- `lib/db.ts`: storage. Everything is saved to `data/db.json`. Delete that file to reset.
- `app/globals.css`: theme (matches the SIP website).

POC only: no real auth (email sign-up is just saved), no emails, no analytics. To test the friend flow on the same computer, open the friend link in a private window.
