# CanteenQ · IN3510 Assignment 2

**Module:** IN3510 Wireless Communication and Mobile Networks, University of Moratuwa, 2026
**Type:** Individual assignment · **Weight:** 18% of the module mark (60% of the continuous assessment) · **Deadline:** Monday 21 December 2026, 11:59 PM

A two-page summary of this assignment is in [IN3510_CanteenQ_Instructions.pdf](IN3510_CanteenQ_Instructions.pdf): page 1 has the instructions, page 2 shows what a 100-mark submission looks like (screenshots and a checklist). This README has the full details.

## Student details (fill this in)

**First, your index number.** Type it in **one place only**, `app/student.json`:

```json
"indexNumber": "214001A",
```

The app then says "Hi, 214001A" and shows it at the top of every screen, sends it with your orders and chat messages (the kitchen page shows who ordered and who wrote), and the commit check copies it into the **Index number** line below every time you commit. Until it is set, the app shows a red **Index number missing** box and "No index" at the top right.

Then fill in the rest (**5 marks** for this section). Replace each `<...>` below with your own answer. Keep the labels (`**Name:**` and so on) exactly as they are, because the grader reads them.

- **Name:** R.M.V.K.Rathnayaka
- **Index number:** 234179R
- **AI tools used:** Antigravity (Gemini), to analyze the assignment PDF, troubleshoot Node.js setup, and explain concepts, hints, and edge cases and Chatgpt to understand the concepts of web sockets and server sent events.

## What CanteenQ is

At lunch the campus canteen queue takes 20 minutes. CanteenQ lets students order before class ends, watch their order get ready, and collect it without waiting.

- **Menu:** today's food with photos and prices, and a live "orders waiting" banner.
- **My order:** a countdown that the server pushes every second, then "Ready".
- **Kitchen chat:** message the kitchen ("no onions please") and get replies at once.
- **Network:** what the app does on your connection, and a latency test.

The canteen is a busy wireless place. Hundreds of phones share the Wi-Fi, and students switch between Wi-Fi and mobile data on the way. The app has to cope with that.

```
 Phone / simulator / browser                    Your computer
┌──────────────────────────┐                 ┌───────────────────────────┐
│  CanteenQ app (Expo)     │   REST (poll)   │  CanteenQ server (Express)│
│  app/src/tasks/  ◄─ YOU  │ ──────────────► │  GET /menu  GET /queue    │
│                          │   SSE (push)    │  POST /orders GET /ping   │
│                          │ ◄────────────── │  GET /events  (timer)     │
│                          │   WebSocket     │  ws /chat                 │
│                          │ ◄─────────────► │  /kitchen.html (staff)    │
└──────────────────────────┘                 └───────────────────────────┘
```

## Your task

The server and every screen are already written. **You write 6 functions, one in each file in `app/src/tasks/`.** Each one covers one core idea from the labs:

| Task | File | Function | Concept | Lab | Marks |
|---|---|---|---|---|---|
| 1 | `network.ts` | `networkPlan` | Network state, mobile data vs Wi-Fi, slow links (uses the ping latency from Task 2) | 1, 2, 3 | 10 |
| 2 | `speed.ts` | `measureLatency` | Speed: latency (round-trip time) | 3 | 15 |
| 3 | `cache.ts` | `loadWithCache` | Caching with a time to live | 3 | 20 |
| 4 | `polling.ts` | `startPolling` | Polling | 4 | 10 |
| 5 | `websocket.ts` | `connectChat` | WebSocket | 4 | 15 |
| 6 | `sse.ts` | `readTimerEvent` | Server-Sent Events and a server-side timer | 7 | 20 |

Each function has a comment that tells you its **INPUT**, its **OUTPUT**, its **RULES** (where needed), some **EXAMPLES** and a few **HINTS**. The INPUT, OUTPUT and RULES are the full specification: every rule written there is tested, including edge cases such as a value exactly on a limit. Read them carefully; the hints only point you in the right direction. Each answer is only a few lines (about 3 to 12).

Write your code only where it says `✏️ INSERT YOUR CODE HERE`, and delete the `throw new Error('TODO Task N')` line below it.

### Rules

1. Edit **only** the 6 files in `app/src/tasks/` (plus your index number in `app/student.json`). Do not change a function's name, inputs or output type.
2. Do **not** change anything in `server/`, `app/src/app/`, `app/src/lib/`, `app/src/components/` or `app/tests/`. The grader uses its own clean copy of all of these, so changes there are ignored.
3. Do not add npm packages.
4. This is individual work. AI rules are below.

## Commits (Conventional Commits)

This folder is already a **git repository** with one starter commit. Commit your work as you go. **Every commit message must follow [Conventional Commits](https://www.conventionalcommits.org/)** (5 marks):

```
type(scope): description
```

- **type** is one of: `feat` (new feature), `fix` (bug fix), `docs` (README or comments), `test`, `refactor`, `style`, `chore`, `perf`, `build`, `ci`.
- **scope** is optional. Use the task file name, e.g. `network`, `cache`, `sse`.
- **description** says what changed, in lower case, with no full stop at the end.

Examples:

```bash
git add app/src/tasks/network.ts
git commit -m "feat(network): choose photo size and poll rate per connection"
git commit -m "fix(speed): round the average latency"
git commit -m "docs(readme): fill in student details"
```

A check runs on every commit and rejects a message that does not follow the format, so you can fix it at once. It turns on by itself when you run `npm install` in `app/`. Do not delete the `.git` or `.githooks` folders. To see your commits:

```bash
git log --oneline
```

Your marks for commits are the share of your commits that follow the format. The starter commit is not counted, and no commits means no marks. Commit after each task rather than once at the end.

## Set up and run

You need Node.js 20 or newer (LTS). To see the app you need one of these: the iOS Simulator, an Android emulator, Expo Go on a phone, or a web browser.

**Terminal 1, the server:**

```bash
cd server
npm install
npm start
```

The server runs on `http://localhost:8080`. The kitchen page is at `http://localhost:8080/kitchen.html`. Open it to reply in the chat and to make orders ready sooner.

**Terminal 2, the app:**

```bash
cd app
npm install
npx expo start
```

Then press `i` for the iOS Simulator, `a` for the Android emulator or `w` for the web browser, or scan the QR code with Expo Go. A phone must be on the same Wi-Fi as your computer. The app finds the server on the computer that runs `npx expo start`. If it cannot, start the app with the address set by hand:

```bash
EXPO_PUBLIC_API_URL=http://<your-computer-ip>:8080 npx expo start
```

Until you finish a task, its part of the app shows a yellow **"Task N not done yet"** box. When your function works, the box goes away and the feature works.

## Check your work

```bash
cd app
npm test
```

This runs the sample tests in `app/tests/sample/` (the server does not need to be running). A passing sample test is a good sign, but the grader runs **more** tests on the same functions: several test cases per task, one for each rule in the comment above the function, including edge cases. Make sure your function follows every rule in INPUT, OUTPUT and RULES, not only the examples.

Also check that your code has no type errors:

```bash
npm run typecheck
```

## How you are marked (100 marks)

| Part | Marks | How |
|---|---|---|
| The 6 functions | 90 | Task 1: 10, Task 2: 15, Task 3: 20, Task 4: 10, Task 5: 15, Task 6: 20. Each task has several automatic test cases, and each case you pass earns an equal share of that task's marks, so a partly correct function still earns marks. A task that still throws `TODO` gets 0. |
| Conventional Commits | 5 | Share of your commits whose message follows the format |
| README | 5 | Student details filled in: Name 2, Index number 2, AI tools used 1 |

### Weight in the module

The continuous assessment (CA) is 30% of the IN3510 module mark. Assignment 1 and this Assignment 2 make up the CA.

| Component | Share of the CA | Share of the module mark |
|---|---|---|
| Assignment 1 | 40% | 12% |
| **Assignment 2 (this assignment)** | **60%** | **18%** |
| Continuous assessment total | 100% | 30% |
| End-of-semester exam | | 70% |
| **Module total** | | **100%** |

Your mark out of 100 for this assignment counts as 18% of your module mark. For example, 80/100 here gives 0.80 × 18 = 14.4 module marks.

- Only your 6 files in `app/src/tasks/` are tested. A function that still throws `TODO Task N`, or that has a type error, gets no marks for that task.

## Submit

1. Put your index number in `app/student.json`, fill in **Name** and **AI tools used** at the top of this README, and commit (`docs(readme): ...`). Check that the **Index number** line now shows your index number.
2. Check that everything is committed: `git status` should say "nothing to commit".
3. Delete both `node_modules` folders (`server/node_modules` and `app/node_modules`).
4. Zip the whole `CanteenQ` folder, **including the hidden `.git` folder**, and name the zip with your index number, e.g. `214001A.zip`. Without `.git` your commits cannot be marked.
   - macOS/Linux terminal: `zip -r 214001A.zip CanteenQ -x "*/node_modules/*"` (run it from the folder above `CanteenQ`)
   - Windows (PowerShell or Command Prompt, Windows 10 or newer): `tar -a -c -f 214001A.zip --exclude=node_modules CanteenQ` (run it from the folder above `CanteenQ`)
5. Upload the zip on the course page.

## Using AI tools

You may use AI tools to **explain** concepts, hints and error messages. You may **not** use them to write the 6 functions for you. The task files and `app/AGENTS.md` tell AI assistants not to write the code. Do not remove those notes. Write in **AI tools used** above which tools you used and what for. You must be able to explain every line you submit.

**Penalty:** submissions are checked for AI-generated code. A penalty may be applied to your mark if AI-generated code is detected, or if the notes to AI tools are removed or changed.

## Troubleshooting

| Problem | Fix |
|---|---|
| Red **Index number missing** box, or "No index" at the top right | Type your index number in `app/student.json` (six digits and a letter, e.g. `214001A`), save, and reload the app (press `r` in the Expo terminal). |
| README **Index number** line still shows `<...>` after a commit | Set `app/student.json` first, then commit again. The check copies it into README.md before each commit. |
| App shows "Network request failed" or "Stream failed" | Start the server (`npm start` in `server/`). On a phone, check that it is on the same Wi-Fi, or set `EXPO_PUBLIC_API_URL`. |
| Phone cannot reach the server on campus Wi-Fi | Campus Wi-Fi may block devices from talking to each other. Use the simulator, emulator or the web version instead. |
| Port 8080 in use | `PORT=9000 npm start` in `server/`, then `EXPO_PUBLIC_API_URL=http://localhost:9000 npx expo start` in `app/`. |
| Order takes too long while testing | `PREP_SECONDS=15 npm start` in `server/`, or press **Ready now** on the kitchen page. |
| Strange Metro errors | `npx expo start -c` clears the cache. |
| Sample test for Task 5 fails with "Cannot find module 'express'" | Run `npm install` in `server/` too. |
| Commit rejected with "not a Conventional Commit" | Rewrite the message as `type(scope): description`, e.g. `feat(cache): load menu cache-first`. |
| I already made a commit with a bad message | Only the last one can be fixed easily: `git commit --amend -m "fix(cache): ..."`. |
