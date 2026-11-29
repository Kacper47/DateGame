# 📅 DateGame

**DateGame** is an interactive browser game designed to train memory, focus, and logical thinking. The player is asked to identify the day of the week based on a randomly generated date. It's a simple but effective mental exercise — a great brain warm-up for both educational and recreational purposes.

There are many techniques for recognizing the day of the week from a date — for example, if you memorize a few years' worth of day patterns, the cycle repeats every 28 years, or even every 11 years (if you account for leap years carefully). You can also calculate it mathematically or associate dates with personal memories. DateGame is the place to test and sharpen these skills.

🔗 **Demo:** [Launch the app](https://684815c6a6c926ed8c01574d--fancy-capybara-aa2078.netlify.app/)

---

## 🚀 Running locally

The repository has two parts: `frontend/` (React + Vite) and `backend/` (Java 25, Spring Boot, PostgreSQL).

**Everything in Docker** (needs only Docker)

```bash
git clone https://github.com/Kacper47/DateGame
cd DateGame
cp .env.example .env   # then set your own DB_PASSWORD and APP_JWT_SECRET
docker compose up --build
```

Open `http://localhost:3000`. nginx serves the React app and forwards `/api` to the backend, so the page and the API share one origin (the login lives in an HttpOnly cookie). Stop with `docker compose down`; the data stays in a Docker volume (`docker compose down -v` deletes it).

**Frontend development** (hot reload; the backend from Docker keeps running on port 8080)

```bash
cd frontend
npm install
npm run dev     # http://localhost:5173, /api is forwarded to localhost:8080
npm test
```

**Backend tests** (they start PostgreSQL in Docker with Testcontainers): `cd backend && ./mvnw test`.

The version without the backend is kept on the `basic-static` branch.

---

## Technology

The project was built using the **React** library (with JavaScript) and the **Vite** build tool, enabling the creation of modern, component-based web applications.

React provides:
- efficient application state management,
- dynamic UI updates,
- greater modularity — components created once can be reused multiple times with different data.

---

## Game Modes

![alt text](frontend/src/readme/image.png)

### Training
The player practices identifying the day of the week on their own. They draw a date, think it over, and then reveal the answer. After revealing, the day of the week is shown along with a full calendar displaying the layout of days for the drawn month and year.

![alt text](frontend/src/readme/image-2.png)
![alt text](frontend/src/readme/image-3.png)

### Timed Mode
The player answers a series of questions against the clock. Each incorrect answer adds a **+10 second** penalty. At the end, the total elapsed time is displayed.

![alt text](frontend/src/readme/image-6.png)
![alt text](frontend/src/readme/image-7.png)
![alt text](frontend/src/readme/image-8.png)

---

## Options

Both modes include a settings panel where you can configure:
- **Year range** – the range of dates from which questions are drawn (1–2100),

![alt text](frontend/src/readme/image-4.png)

- **Number of dates** *(timed mode)* – number of questions per game (1–20),

![alt text](frontend/src/readme/image-5.png)

---

## Algorithms

### `getRandomDate(minYear, maxYear)`
Draws a valid calendar date from the given year range. Accounts for:
- varying month lengths,
- leap years (February with 29 days).

### `getDayOfWeek({ day, month, year })`
Determines the day of the week based on a date. Uses a system of **"pushes"** — offsets assigned to each month relative to a base year (year 0, August = Monday).

Final formula:
```
(day + POLISH_MONTHS[month].push + pushDayYear + 6) % 7
```

Where `pushDayYear` accounts for the yearly offset and a correction for leap years (the double shift only occurs after February).

All logic is implemented **locally** — no external API calls required, ensuring instant results.