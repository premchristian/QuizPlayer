# QuizVerse - Modern Interactive Quiz Player

QuizVerse is a responsive, highly animated, and fully featured React application built with **Vite, Tailwind CSS, React Router, Firebase Firestore, and Framer Motion**. 

---

## 🌟 Key Features

1. **Interactive Quiz Listing Dashboard**
   - Fetches quizzes dynamically from a structured `/quiz.json` file.
   - Category filter pills (e.g. Programming, Sports, Science) with smooth filter reflow animations.
   - Text search filter matching quiz titles and descriptions.
   - Difficulty tier filter (Easy, Medium, Hard) represented by color-coded badges.
   - Dark & Light Mode theme toggles with smooth layout background color transitions.
   - Persistent Sound volume controllers.

2. **Smart Setup & Pre-game Controls**
   - Toggle **Shuffle Questions** to randomize the question layout order for unique quiz iterations.
   - Toggle **Shuffle Options** to randomize multiple choice configurations, preventing repetitive option structures.

3. **Gamified Quiz Player Interface**
   - Progressive header tracking current question counts and scoring statuses.
   - Circular countdown warning timer showing remaining time, turning red and pulsing under 5 seconds.
   - **Keyboard Navigation Support**: Press keys `1`, `2`, `3`, `4` or `A`, `B`, `C`, `D` to choose an option, and `Enter`/`Space` to advance.
   - **Locks & Reveals**: Prevents option modifications once clicked. Highlights the correct option in green, incorrect selection in red, and expands a descriptive explanation panel explaining *why* the answer is correct.
   - **Failsafe Timer Transition**: Auto-navigates to the next question when time hits zero.
   - **Synthesized Audio Effects**: Custom synthesized chimes, clicks, buzzing, and victory arpeggios using the native **Web Audio API** (zero-dependency, no assets to load).

4. **Visual Result Cards & Standings**
   - Accuracy progress circle with correct/incorrect summary cards.
   - Confetti particle explosion celebrations on scoring 80% or above.
   - **Firebase Leaderboard Collection**: Forms asking for player names and inserting records (`name`, `quizId`, `quizTitle`, `score`, `percentage`, `completedAt`) into a Firestore collection.
   - **Top 10 Highscores**: Dynamic leaderboard displaying ranks, names, scoring values, and submission dates. Sorting and ranking are resolved client-side to operate out-of-the-box without requiring complex Firebase composite indexes.

---

## 🛠️ Technology Stack

- **Framework**: React 19 (Vite)
- **Styling**: Tailwind CSS v4 (using `@tailwindcss/vite` first-class compiler)
- **Routing**: React Router (v7)
- **Animations**: Framer Motion 12
- **Database**: Firebase Firestore
- **Visual Effects**: Canvas Confetti
- **Icons**: Lucide React
- **Audio**: HTML5 Web Audio API

---

## 📥 Getting Started & Installation

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Setup Steps
1. Navigate to the project directory:
   ```bash
   cd quiz-player
   ```

2. Install the dependencies:
   ```bash
   npm install
   ```

3. Run the development server locally:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in your browser.

4. To build the production distribution bundle:
   ```bash
   npm run build
   ```

---

## 🔥 Firebase Leaderboard Schema
The leaderboard widget connects to the `leaderboard` Firestore collection. The documents saved follow this structure:
```json
{
  "name": "Alex Mercer",
  "quizId": "quiz_2",
  "quizTitle": "React.js Basics",
  "score": 80,
  "percentage": 80,
  "completedAt": "Timestamp (Firestore Field)"
}
```

---

## 🤖 AI Usage & Reflection

As part of the project evaluation criteria, here is a short breakdown of how AI assisted in the development process:

### AI Tools Used
- **Gemini 3.5 Flash** (via Antigravity Coding Agent)

### Where AI Helped
- **Tailwind CSS v4 Configuration**: Guided the setup of the `@tailwindcss/vite` plugin inside the Vite configuration, which compiles classes directly without requiring manual `tailwind.config.js` files.
- **Micro-Animations with Framer Motion**: Crafted custom transitions for card entry grids, layout changes, and linear timer status tracking.
- **Client-Side Firebase Standings Sort**: Provided the architectural pattern of querying Firestore for matches by `quizId` and sorting score/dates on the client side. This prevents the application from failing or throwing `index required` errors if Firestore composite indexes are missing.

### What Was Handled Manually (Developer Customizations)
- **Web Audio API Synth Hook**: Designed the synthesizer code that creates raw oscillators, gain nodes, and pitch/frequency ramps inside the `useSound` hook. This replaces heavy external sound files and handles browsers' audio suspension states seamlessly.
- **Keyboard Navigation Mapping**: Implemented event listeners that handle numerical (`1`-`4`) and alphabetical (`a`-`d`) key presses to make choice selection accessible.
- **Shuffle state architecture**: Wrote the logic that shuffles options once at quiz start and stores them alongside the questions, preventing layout redraws from scrambling option positions mid-game.
