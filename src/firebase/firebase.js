// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyCh1x_9h4OYu6ZltoTXVgOXjN0fWQ0MSfY",
  authDomain: "quiz-player-700ae.firebaseapp.com",
  projectId: "quiz-player-700ae",
  storageBucket: "quiz-player-700ae.firebasestorage.app",
  messagingSenderId: "953466723237",
  appId: "1:953466723237:web:ecb4ab46328fab5ab1664c",
  measurementId: "G-05Y121QHT2"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = typeof window !== "undefined" ? getAnalytics(app) : null;
const db = getFirestore(app);

export { app, db, analytics };