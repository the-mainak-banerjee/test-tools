# Test Apps: POC Plan

**This is a POC.** It runs locally. There is no real auth, database, email or analytics: everything is saved to `data/db.json` in this folder, and the tech team rebuilds it properly later.

Branding: **The Second Income Project**, *"An initiative by The Second Income Project · Reputation Tribe, India's biggest personal branding community."* Theme follows the SIP website: Inter + Poppins, paper `#F6F8FC`, LinkedIn blue `#0A66C2`, yellow `#FFE11B`, ink `#111`. Buttons have a yellow fill, an ink border and no shadow.

## Tools and what each one promotes

| Tool | Route | Promotes |
|---|---|---|
| My Year on LinkedIn | `/my-year` | **LinkedIn Marathon** (starts 2 Jan 2027, six Saturdays, ₹2,500 till 21 Dec then ₹3,200, 10% off for 2+ together) |
| The Reputation Test | the artifact for now, ported later | **Personal Branding Cohort** |

## The flow (same for every tool)

1. Take the test. No sign-up needed. Name and LinkedIn URL are asked **last**.
2. Teaser result: the first slides are open and the rest are blurred.
3. **The friend link is given right away, before sign-up**, so sharing is never lost.
4. Sign up with **email only**, plus a consent checkbox for programme emails (unticked by default).
5. Full result opens: persona, lesson, 2027 pledge, 3-step plan, then the **LinkedIn Marathon promo**.
6. Friends answer in about 60 seconds without an account. They choose whether to show their name (anonymous by default). After answering they get "Your turn" first, with a small marathon line under it.
7. Once 3 friends have answered, **The Mirror** unlocks: what you think vs what they said.

### When the LinkedIn Marathon is promoted
- **One fixed card beside the results, always visible**, using their own pledge: "You said that in 2027 you'll ___. Don't do it alone." No promo inside the result cards.
- **Second spot: when The Mirror unlocks.** The gap between what they think and what friends said is the most emotional moment, and the "join with an accountability partner, 10% off" line fits here.
- **Friend thank-you screen:** a single line under "Take it yourself", never the first thing they see.

## My Year on LinkedIn: questions

Self (11):
1. How often do you post on LinkedIn? (per week)
2. The post you're proudest of this year (your favourite)
3. The post that did best (most reach or reactions)
4. What do you think your audience loves most about your posts?
5. How many real relationships did LinkedIn bring you this year?
6. The one person you met through LinkedIn who mattered most (optional)
7. What professional benefits did LinkedIn bring you this year? (multi-select)
8. Your biggest LinkedIn lesson this year
9. What do you want to be known for on LinkedIn?
10. The one thing you'll change about your LinkedIn strategy in 2027
11. Your 2026 on LinkedIn in one word
12. (last) Your name and LinkedIn URL

Friends (7, may change later): how they know you · what you're known for · what they love about your posts · a post they remember · how often they see your posts · what you should post more of in 2027 · your year in one word · (end) show my name: yes/no.

## Result cards
Every card is 1:1, the size of a LinkedIn image post. After sign-up the whole year shows as a grid of cards (no tap-through). The friend link and the LinkedIn Marathon card sit beside the cards at all times.

| # | Slide | Before sign-up |
|---|---|---|
| 1 | Your 2026 in one word | Open |
| 2 | Your rhythm: posting, relationships, benefits | Open |
| 3 | Favourite vs best post | Open |
| 4 | Your persona + how rare it is | Blurred |
| 5 | The person who mattered | Blurred |
| 6 | The lesson | Blurred |
| 7 | Your 2027 pledge | Blurred |
| 8 | Your 3 moves for 2027 | Blurred |
| 9 | The Mirror (3+ friend answers) | Blurred |

All persona and slide copy is a **draft for you to edit**, kept in `lib/myYear.ts`.

## Task list

- [x] Plan
- [x] Next.js app with local JSON storage
- [x] Home page with tool cards
- [x] My Year on LinkedIn: questions, teaser, friend link, email sign-up + consent, full slides, marathon promo. **Final and locked on 7 Dec 2026** (git tag `my-year-final`). Don't change it without asking.
- [x] Friend flow with show-name choice, thank-you screen
- [x] The Mirror (opens from the first friend answer)
- [ ] **Shareable creatives (after the flow is done):** a set of images people post straight to LinkedIn, built to spark curiosity. Ideas to design:
  - "My 2026 on LinkedIn in one word: ___. My friends said: ___." (gap creates curiosity)
  - Persona card with rarity ("Only 9% are Quiet Experts")
  - 2027 pledge card, signed and dated (public promise; good for a 1 Jan post)
  - "What my audience actually loves about my posts" reveal card
  - Favourite vs best post: "My heart and my audience disagreed"
  - Every creative carries the tool name, SIP brand and URL, and the post copy is pre-written
- [ ] Port the Reputation Test onto the same engine (promotes the Personal Branding Cohort)
- [ ] Hand over to the tech team: real auth, database, email, analytics, link previews
