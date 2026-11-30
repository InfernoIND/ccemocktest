# ગુજરાત સ્પર્ધાત્મક પરીક્ષા — મૉક ટેસ્ટ પોર્ટલ

A static, Gujarati-language CBT (computer-based test) practice site. Plain HTML, CSS and JavaScript.
No backend, database, login, framework, CDN or API. All user data stays in the browser (LocalStorage).

> **Please read first**
> - All 8 exams are **custom practice tests** (કસ્ટમ પ્રેક્ટિસ ટેસ્ટ). Question counts, duration, distribution and marking are
>   practice defaults, **not official patterns**.
> - The 54 included questions are **demonstration questions** written to test the software. They are **not previous-year
>   questions**. Have a subject expert check them (and your own) before others study from them.
>   Current-affairs demos refer to 2023–2024 events.
> - This is not a government website. Do not add government emblems or present it as official.

## Features

- Instructions screen, countdown timer, automatic submission, submit confirmation
- Save & Next, Previous, Next, Mark for Review, Clear Response, subject tabs, five-state question palette
- Refresh / crash recovery, close-tab warning, one active tab at a time
- Configurable positive and negative marks; results, subject-wise analysis, question review, attempt history
- Question bank: add, edit, delete, search, filter by subject/topic, JSON import and export

## Run locally

**Option 1 — open the file:** double-click `index.html`. In this mode the data comes from `data/bundle.js`.

**Option 2 — local server (recommended while editing data):**

```bash
cd gujarat-exam-platform
python3 -m http.server 8000      # Windows: py -m http.server 8000
```

Open <http://localhost:8000>. A server reads the JSON files in `data/` directly.

> After changing anything in `data/`, run `node tools/build-data.js` (needs Node.js 18+).
> It validates every file and rebuilds `data/bundle.js`. Skip it only if you never open the site as a file.

Results saved when opened as a file, on `localhost` and on your deployed site are stored separately.

## Deploy (GitHub + Vercel)

1. Create an empty GitHub repository.
2. From the project folder:
   ```bash
   git init
   git add .
   git commit -m "Gujarati mock test platform"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo>.git
   git push -u origin main
   ```
   (Or use GitHub's "Add file → Upload files" and drag in the folder's contents.)
3. On <https://vercel.com>, choose **Add New → Project** and import the repository.
4. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Click **Deploy**.

`index.html` must be at the repository root (or set Vercel's Root Directory to the folder that holds it).
Any static host works, including GitHub Pages. Check your host's current free-plan terms, especially for commercial use.

## Project structure

```
index.html
css/style.css
js/utils.js              helpers, Gujarati digits, dialogs
js/storage.js            LocalStorage (session, history, question changes)
js/engine.js             validation, paper building, answer states, scoring (no DOM)
js/timer.js              timestamp-based countdown
js/data-loader.js        loads data/
js/exam.js               exam screen
js/results.js            result and history pages
js/question-manager.js   question bank page
js/app.js                routing, home, instructions
data/manifest.json       list of exam and question files
data/subjects.json       subject ids and Gujarati names
data/exams/*.json        one configuration per exam
data/questions/*.json    one question bank per file
data/bundle.js           generated copy for file:// use
tools/build-data.js      validate + build bundle
tests/                   unit and browser tests
assets/                  icon and question images
```

## Exam configuration

`data/exams/<name>.json`:

```json
{
  "id": "police-constable",
  "name": "ગુજરાત પોલીસ કોન્સ્ટેબલ",
  "nameEn": "Gujarat Police Constable",
  "patternStatus": "custom",
  "patternSource": null,
  "language": "gu",
  "totalQuestions": 25,
  "durationMinutes": 25,
  "totalMarks": 25,
  "positiveMarks": 1,
  "negativeMarks": 0.25,
  "shuffleQuestions": true,
  "questionBanks": ["*"],
  "distribution": [
    { "subject": "maths", "questions": 10 },
    { "subject": "reasoning", "questions": 15 }
  ]
}
```

| Field | Meaning |
|---|---|
| `negativeMarks` | Marks deducted per wrong answer, written as a positive number. `0` disables it. For one third use `0.333333`. |
| `totalMarks` | Informational. Scoring uses questions × `positiveMarks`; a mismatch shows a warning. |
| `questionBanks` | `["*"]` for all banks, or bank ids such as `["demo-maths", "local"]`. `local` means questions added in the browser. |
| `distribution` | Questions per subject. If the sum differs from `totalQuestions`, it is scaled proportionally and a notice is shown. Omit for a random mix. |
| `language` | Descriptive only. The interface is Gujarati. |

If a subject has too few questions, the test is shortened and says so. Questions are never repeated or borrowed
from another subject. The shipped distributions need at most 6 questions per subject.

**Score** = correct × `positiveMarks` − wrong × `negativeMarks`. Unattempted questions score 0, and totals can be negative.
**Accuracy** = correct ÷ attempted. Questions that are answered *and* marked for review are evaluated.

### Add a new examination

1. Copy a file in `data/exams/`, give it a new `id` and `name`, and edit the numbers.
2. Add the file name to `exams` in `data/manifest.json`.
3. Run `node tools/build-data.js`.

### Mark a pattern as verified

Only after checking it against the recruitment board's own notification:

```json
"patternStatus": "verified",
"patternSource": {
  "title": "Notification title and advertisement number",
  "url": "https://official-website/notification.pdf",
  "checkedOn": "YYYY-MM-DD"
}
```

All three source fields are required. The software checks that they exist, not that they are true.
The custom label remains if there are too few questions or the distribution had to be scaled.

The engine applies one marking scheme per exam, one overall timer and four options per question. Patterns that need
sectional timers, different marks per section, qualifying papers, a fifth "not attempted" option or multiple stages
are not supported without code changes.

## Question banks

```json
{
  "bankId": "maths-set-1",
  "title": "ગણિત સેટ ૧",
  "questions": [
    {
      "id": "maths-set1-001",
      "question": "૮૦૦ ના ૧૫% કેટલા થાય?",
      "questionEn": "What is 15% of 800?",
      "options": ["૧૦૦", "૧૨૦", "૧૪૦", "૧૬૦"],
      "correctAnswer": "B",
      "subject": "maths",
      "topic": "ટકાવારી",
      "difficulty": "easy",
      "explanation": "૮૦૦ × ૧૫ ÷ ૧૦૦ = ૧૨૦.",
      "source": "સ્વરચિત",
      "image": "assets/figure.png"
    }
  ]
}
```

- Required: `id`, `question`, `options` (exactly 4, all different), `correctAnswer`, `subject`.
- `correctAnswer` is a letter `"A"`–`"D"`, never a number, to avoid off-by-one mistakes.
- `id`: English letters, digits, `- _ . :`, up to 80 characters, unique across all banks.
- Optional: `questionEn`, `topic`, `difficulty` (`easy`/`medium`/`hard`), `explanation`, `source`, `image`
  (relative path, `https://` URL or `data:image/...`), `demo` (shows the demo badge).
- Save files as UTF-8.

Subject ids: `maths`, `reasoning`, `polity`, `indian-history`, `gujarat-history`, `indian-geography`,
`gujarat-geography`, `gk`, `current-affairs`. Add more in `data/subjects.json`.

### Import questions

**For this browser only:** open પ્રશ્ન બેંક → JSON આયાત કરો. A report shows new, existing and invalid questions before
anything changes. A plain array of questions is also accepted. Maximum file size is 5 MB, and the browser's storage
limit (typically about 5 MB in total) also applies.

**For everyone who visits your site:**

1. Put the file in `data/questions/`.
2. Add its name to `questionBanks` in `data/manifest.json`.
3. Run `node tools/build-data.js`, then commit and push.

An exported file works as a bank file. If it contains ids that exist in other banks (for example after "export all"),
the first loaded copy wins and the rest are reported, so replace the old files or remove them from the manifest.

To remove the demo questions, delete their names from the manifest (after adding your own banks).

## Good to know

- Selecting an option saves it immediately; Next, Previous and the palette never discard answers.
- The timer continues while the page is closed. If time ran out, the test is submitted when the site is next opened.
- Browsers word the close/refresh warning themselves, and some mobile browsers do not show it.
- History keeps the latest 50 attempts. When storage fills up, review detail of older attempts is dropped first.
- Clearing browser data erases results and question changes. Export your questions for backup.
- This is a practice tool, not a secure exam system: answers are readable in the source and the device clock can be changed.
- Gujarati text uses the device's fonts (Noto Sans Gujarati, Nirmala UI, Shruti and similar).
- Set `GEP.GUJARATI_DIGITS = false` in `js/utils.js` to show 0–9 in the interface.

## Tests

```bash
node --test tests/unit.test.js     # engine, scoring, timer, storage, data (Node 18+, no packages)
python3 tests/e2e.py               # browser flows (needs Python Playwright)
```

The browser test expects the shipped demo data and exam settings; the unit tests also work with your own data.
