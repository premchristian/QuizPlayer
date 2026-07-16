# QuizPlayer - Project Documentation

## Overview

QuizPlayer is a quiz application built using React and Vite. The goal of this project was to create a fast, responsive, and interactive quiz platform where users can play quizzes, view their results, and save their scores to a Firebase leaderboard.

While developing this project, I focused on creating a smooth user experience with clean UI, animations, keyboard accessibility, and responsive layouts.

---

# Tech Stack

- React 19
- Vite
- Tailwind CSS
- React Router DOM
- Firebase Firestore
- Framer Motion
- Lucide React
- Canvas Confetti
- Web Audio API

---

# Project Structure

```
quiz-player/
│
├── public/
│   └── quiz.json
│
├── src/
│   ├── assets/
│   ├── components/
│   │   └── QuizCard.jsx
│   ├── context/
│   │   └── ThemeContext.jsx
│   ├── firebase/
│   │   └── firebase.js
│   ├── hooks/
│   │   └── useSound.js
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Quiz.jsx
│   │   └── Result.jsx
│   ├── utils/
│   │   └── shuffle.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
│
├── package.json
├── vite.config.js
└── PROJECT.md
```

---

# Features

## Home Page

- Displays all available quizzes
- Search quizzes by title
- Category filter
- Difficulty badges
- Dark and Light mode
- Sound on/off option

---

## Quiz Configuration

Before starting the quiz, users can:

- Shuffle questions
- Shuffle answer options

This makes the quiz different every time.

---

## Quiz Player

Features included:

- Progress bar
- Timer for every question
- Auto next question when time ends
- Correct and incorrect answer highlighting
- Explanation after answering
- Keyboard shortcuts
- Responsive layout
- Smooth animations

---

## Result Page

After completing the quiz:

- Final score
- Accuracy percentage
- Correct and wrong answers
- Animated progress circle
- Confetti celebration
- Firebase leaderboard
- Top 10 rankings

---

# Firebase

Quiz results are stored in Cloud Firestore.

Collection Name

```
leaderboard
```

Document Example

```json
{
  "name": "Prem",
  "quizId": "quiz_1",
  "quizTitle": "General Knowledge",
  "score": 80,
  "percentage": 80,
  "completedAt": "Timestamp"
}
```

---

# Sound Effects

Instead of using audio files, I created sound effects using the browser's Web Audio API.

Different sounds are played for:

- Correct answer
- Wrong answer
- Timer warning
- Quiz completion

This reduces loading time because no external audio files are required.

---

# Keyboard Shortcuts

| Key | Action |
|------|--------|
| 1 / A | Select first option |
| 2 / B | Select second option |
| 3 / C | Select third option |
| 4 / D | Select fourth option |
| Enter / Space | Next Question |

---

# Responsive Design

The application works on:

- Desktop
- Laptop
- Tablet
- Mobile devices

Tailwind CSS was used to create responsive layouts.

---

# Learning During Development

While building this project, I referred to several official resources and AI tools whenever needed.

### Documentation

- React Official Documentation
- Tailwind CSS Official Documentation
- Firebase Documentation
- Framer Motion Documentation
- Vite Documentation

These helped me understand best practices, component structure, routing, styling, animations, and Firebase integration.

---

# AI Assistance

I also used AI tools during development for learning and improving the project.

They were mainly used for:

- Understanding new React concepts
- Finding solutions for bugs
- Debugging JavaScript errors
- Learning Firebase integration
- Improving animations
- Writing cleaner code
- Creating better UI effects
- Getting explanations for difficult topics

AI tools used:

- ChatGPT
- Antigravity

The final implementation, testing, integration, and customization were completed by me.

---

# Future Improvements

Some features I would like to add later:

- User Authentication
- Admin Dashboard
- Difficulty Levels
- Timer Settings
- Quiz Categories from Database
- User Profiles
- Certificates
- Analytics Dashboard

---

# Conclusion

QuizVerse helped me improve my React, Firebase, Tailwind CSS, and JavaScript skills. It also gave me hands-on experience with routing, state management, responsive design, animations, Firestore, and building a complete frontend application from scratch.
