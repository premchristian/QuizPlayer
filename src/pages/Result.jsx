/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps, react-hooks/set-state-in-effect */
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Trophy, RefreshCw, Home as HomeIcon, Award, Sparkles, Send, Calendar, Medal, AlertCircle } from "lucide-react";
import confetti from "canvas-confetti";
import { db } from "../firebase/firebase";
import { collection, addDoc, getDocs, query, where, Timestamp } from "firebase/firestore";
import { useSound } from "../hooks/useSound";

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { playSound } = useSound();

  // Retrieve state from router
  const state = location.state || {};
  const { quizId, quizTitle, answers = [], totalQuestions = 0 } = state;

  const [name, setName] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState("");

  // Calculate scores
  const correctCount = answers.filter((a) => a.isCorrect).bind ? 0 : answers.filter((a) => a.isCorrect).length;
  const wrongCount = totalQuestions - correctCount;
  const score = correctCount * 10; // 10 points per correct answer
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  // Sound and Confetti Effect on load
  useEffect(() => {
    if (totalQuestions === 0) return; // Guard clause if direct access without state

    if (percentage >= 80) {
      playSound("victory");
      
      // Fire confetti multiple times for a premium feel
      const duration = 2.5 * 1000;
      const animationEnd = Date.now() + duration;
      const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100 };

      const randomInRange = (min, max) => Math.random() * (max - min) + min;

      const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();

        if (timeLeft <= 0) {
          return clearInterval(interval);
        }

        const particleCount = 50 * (timeLeft / duration);
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
        confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
      }, 250);

      return () => clearInterval(interval);
    } else {
      playSound("incorrect");
    }
  }, [percentage, totalQuestions]);

  // Fetch leaderboard data
  const fetchLeaderboard = async () => {
    if (!quizId) return;
    await Promise.resolve(); // Defer state changes to next microtask to prevent sync react-hooks/set-state-in-effect warning
    setLoadingLeaderboard(true);
    setLeaderboardError("");
    try {
      // Query recent completions for this quiz.
      const q = query(collection(db, "leaderboard"), where("quizId", "==", quizId));
      const querySnapshot = await getDocs(q);
      
      const list = [];
      querySnapshot.forEach((doc) => {
        list.push({ id: doc.id, ...doc.data() });
      });

      // Client-side composite sort to prevent "Firebase Index Required" errors.
      // Ordered by score (descending), then completedAt (descending) for latest time.
      list.sort((a, b) => {
        if (b.score !== a.score) {
          return b.score - a.score;
        }
        const timeA = a.completedAt?.seconds || 0;
        const timeB = b.completedAt?.seconds || 0;
        return timeB - timeA;
      });

      // Keep only top 10
      setLeaderboard(list.slice(0, 10));
    } catch (err) {
      console.error("Error fetching leaderboard: ", err);
      setLeaderboardError("Could not load leaderboard scores.");
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  useEffect(() => {
    if (quizId) {
      fetchLeaderboard();
    }
  }, [quizId]);

  // Submit score to Firestore
  const handleSubmitScore = async (e) => {
    e.preventDefault();
    if (!name.trim() || submitting || !quizId) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "leaderboard"), {
        name: name.trim(),
        quizId,
        quizTitle,
        score,
        percentage,
        completedAt: Timestamp.now(),
      });
      setSubmitted(true);
      playSound("correct");
      
      // Refresh leaderboard list to show new score
      await fetchLeaderboard();
    } catch (err) {
      console.error("Error submitting score: ", err);
      alert("Failed to submit score to leaderboard. Please check your internet connection.");
    } finally {
      setSubmitting(false);
    }
  };

  // Performance message generator
  const getPerformanceDetails = () => {
    if (percentage === 100) {
      return {
        title: "Perfect Score! 🌟",
        desc: "Outstanding! You got every single question right. You are a true master!",
        color: "text-amber-500 dark:text-amber-400",
        bg: "bg-amber-500/10 border-amber-500/25",
      };
    } else if (percentage >= 80) {
      return {
        title: "Excellent Work! 🏆",
        desc: "Amazing job! You have a strong command of this topic. Keep it up!",
        color: "text-emerald-500 dark:text-emerald-400",
        bg: "bg-emerald-500/10 border-emerald-500/25",
      };
    } else if (percentage >= 50) {
      return {
        title: "Good Effort! 👍",
        desc: "You passed! Solid work, but there's room to grow. Review the explanations and try again!",
        color: "text-primary-500 dark:text-primary-400",
        bg: "bg-primary-500/10 border-primary-500/25",
      };
    } else {
      return {
        title: "Keep Learning! 📚",
        desc: "Don't worry, every mistake is a chance to learn. Try again to beat your score!",
        color: "text-rose-500 dark:text-rose-400",
        bg: "bg-rose-500/10 border-rose-500/25",
      };
    }
  };

  // Safe redirect if page is accessed directly without state
  if (!quizId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="text-center p-6 border border-slate-100 dark:border-slate-850 rounded-2xl bg-white dark:bg-slate-900 shadow-xl max-w-sm">
          <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No Active Results</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            It looks like you haven't played a quiz in this session yet.
          </p>
          <button
            onClick={() => navigate("/")}
            className="w-full py-2.5 bg-primary-600 text-white rounded-xl font-semibold shadow-lg shadow-primary-500/10 cursor-pointer"
          >
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  const performance = getPerformanceDetails();

  // Date formatting helper
  const formatDate = (timestamp) => {
    if (!timestamp) return "";
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 transition-colors duration-300">
      {/* Decorative gradient blur background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-400/5 dark:bg-primary-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-400/5 dark:bg-pink-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-4 pt-10">
        
        {/* Victory Header */}
        <div className="text-center mb-10">
          <div className="inline-flex p-4 rounded-3xl bg-gradient-to-tr from-primary-600 to-indigo-600 text-white shadow-xl shadow-primary-500/20 mb-4">
            <Trophy className="w-10 h-10" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-heading">Quiz Completed!</h1>
          <p className="text-slate-400 mt-1">Here is how you performed on "{quizTitle}"</p>
        </div>

        {/* Layout Grid: Left Score Cards, Right Leaderboard */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* ================= LEFT COLUMN: SCORE & PERFORMANCE ================= */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Score Summary Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/30 rounded-3xl p-6 shadow-xl glass text-center"
            >
              {/* Radial Percentage Circle */}
              <div className="relative w-36 h-36 mx-auto mb-6 flex items-center justify-center">
                {/* Background Ring */}
                <svg className="w-full h-full transform -rotate-90">
                  <circle
                    cx="72"
                    cy="72"
                    r="64"
                    className="stroke-slate-100 dark:stroke-slate-800"
                    strokeWidth="10"
                    fill="transparent"
                  />
                  {/* Dynamic Progress Circle */}
                  <motion.circle
                    cx="72"
                    cy="72"
                    r="64"
                    className="stroke-primary-500"
                    strokeWidth="10"
                    fill="transparent"
                    strokeDasharray={2 * Math.PI * 64}
                    initial={{ strokeDashoffset: 2 * Math.PI * 64 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 64 * (1 - percentage / 100) }}
                    transition={{ duration: 1, ease: "easeOut" }}
                  />
                </svg>
                
                {/* Center score */}
                <div className="absolute flex flex-col items-center">
                  <span className="text-3xl font-black font-heading tracking-tight">{percentage}%</span>
                  <span className="text-xxs uppercase tracking-widest text-slate-400 font-bold">Accuracy</span>
                </div>
              </div>

              {/* Performance Box */}
              <div className={`p-4 border rounded-2xl mb-6 ${performance.bg}`}>
                <h3 className={`text-base font-extrabold flex items-center justify-center gap-1.5 ${performance.color}`}>
                  {performance.title}
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  {performance.desc}
                </p>
              </div>

              {/* Stats Breakdown */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs font-semibold text-slate-500">
                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/40">
                  <span className="block text-xl font-bold text-emerald-500">{correctCount}</span>
                  Correct
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/40">
                  <span className="block text-xl font-bold text-rose-500">{wrongCount}</span>
                  Incorrect
                </div>
                <div className="bg-slate-50 dark:bg-slate-900/50 p-3 rounded-xl border border-slate-100 dark:border-slate-800/40">
                  <span className="block text-xl font-bold text-slate-700 dark:text-slate-350">{score}</span>
                  Score
                </div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <div className="flex gap-4">
              <button
                onClick={() => navigate(`/quiz/${quizId}`)}
                className="flex-1 py-3.5 bg-primary-600 hover:bg-primary-500 text-white rounded-2xl font-bold text-sm shadow-lg shadow-primary-500/20 flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
              >
                <RefreshCw className="w-4.5 h-4.5" />
                Play Again
              </button>
              <button
                onClick={() => navigate("/")}
                className="flex-1 py-3.5 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800/80 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-98"
              >
                <HomeIcon className="w-4.5 h-4.5" />
                Browse Quizzes
              </button>
            </div>
          </div>

          {/* ================= RIGHT COLUMN: LEADERBOARD ================= */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Submit Leaderboard Form (Only shows if not submitted yet) */}
            {!submitted ? (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/30 rounded-3xl p-6 shadow-xl glass"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-lg bg-primary-500/10 text-primary-500 flex items-center justify-center">
                    <Award className="w-4.5 h-4.5" />
                  </div>
                  <h3 className="text-lg font-bold font-heading">Submit to Leaderboard</h3>
                </div>
                
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
                  Enter your name to save your score of <strong className="text-slate-800 dark:text-slate-100">{score} points ({percentage}%)</strong> to the global leaderboard.
                </p>

                <form onSubmit={handleSubmitScore} className="flex gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Your Name"
                    maxLength={20}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="flex-1 px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-250 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:text-slate-100 placeholder-slate-400 transition-all"
                  />
                  <button
                    type="submit"
                    disabled={submitting || !name.trim()}
                    className="px-5 bg-primary-600 hover:bg-primary-500 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white rounded-xl font-semibold text-sm flex items-center gap-1.5 cursor-pointer transition-all shadow-md shadow-primary-500/10"
                  >
                    {submitting ? (
                      <span className="w-4 h-4 border-2 border-t-transparent border-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        <span>Submit</span>
                      </>
                    )}
                  </button>
                </form>
              </motion.div>
            ) : (
              /* Submission Success State */
              <motion.div
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="border border-emerald-500/20 bg-emerald-500/5 rounded-3xl p-5 shadow-sm text-center text-emerald-600 dark:text-emerald-400"
              >
                <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center mx-auto mb-2 shadow-md">
                  <Sparkles className="w-4.5 h-4.5" />
                </div>
                <h4 className="text-sm font-bold">Score Saved!</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Your score has been updated in the ranking list below.</p>
              </motion.div>
            )}

            {/* Leaderboard Table Card */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/30 rounded-3xl shadow-xl overflow-hidden glass"
            >
              <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-850 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/20">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                    <Medal className="w-4.5 h-4.5" />
                  </div>
                  <h3 className="text-lg font-bold font-heading">Leaderboard - Top 10</h3>
                </div>
              </div>

              {/* Leaderboard Content */}
              {loadingLeaderboard ? (
                /* Leaderboard Loading */
                <div className="py-20 text-center">
                  <div className="w-8 h-8 border-3 border-slate-200 border-t-primary-600 rounded-full animate-spin mx-auto mb-3" />
                  <span className="text-xs text-slate-400 font-medium">Fetching standings...</span>
                </div>
              ) : leaderboardError ? (
                /* Leaderboard Error */
                <div className="py-12 text-center text-slate-400 px-6">
                  <AlertCircle className="w-8 h-8 text-rose-500 mx-auto mb-2" />
                  <p className="text-sm font-semibold">{leaderboardError}</p>
                  <button
                    onClick={fetchLeaderboard}
                    className="mt-3 text-xs text-primary-500 hover:underline font-bold"
                  >
                    Try reloading
                  </button>
                </div>
              ) : leaderboard.length === 0 ? (
                /* Leaderboard Empty State */
                <div className="py-16 text-center text-slate-400 px-6">
                  <Award className="w-10 h-10 text-slate-300 dark:text-slate-800 mx-auto mb-3" />
                  <p className="text-sm font-semibold">No submissions yet</p>
                  <p className="text-xs text-slate-400 mt-1">Be the first to submit a high score!</p>
                </div>
              ) : (
                /* Leaderboard Table List */
                <div className="divide-y divide-slate-100 dark:divide-slate-850">
                  {leaderboard.map((entry, idx) => {
                    const rank = idx + 1;
                    let rankBadge = (
                      <span className="w-6 h-6 rounded-md bg-slate-100 dark:bg-slate-850 text-slate-600 dark:text-slate-400 text-xs font-black font-heading flex items-center justify-center">
                        {rank}
                      </span>
                    );
                    let rowBg = "";

                    // Highlight top 3 ranks
                    if (rank === 1) {
                      rankBadge = (
                        <span className="w-6 h-6 rounded-md bg-amber-500 text-white text-xs font-black font-heading flex items-center justify-center shadow-md shadow-amber-500/20">
                          🥇
                        </span>
                      );
                      rowBg = "bg-amber-500/2 dark:bg-amber-500/1";
                    } else if (rank === 2) {
                      rankBadge = (
                        <span className="w-6 h-6 rounded-md bg-slate-350 text-white text-xs font-black font-heading flex items-center justify-center shadow-md">
                          🥈
                        </span>
                      );
                    } else if (rank === 3) {
                      rankBadge = (
                        <span className="w-6 h-6 rounded-md bg-amber-600 text-white text-xs font-black font-heading flex items-center justify-center shadow-md">
                          🥉
                        </span>
                      );
                    }

                    return (
                      <div
                        key={entry.id}
                        className={`px-6 py-3.5 flex items-center justify-between transition-colors hover:bg-slate-50 dark:hover:bg-slate-900/30 ${rowBg}`}
                      >
                        {/* Name and Rank */}
                        <div className="flex items-center gap-4">
                          {rankBadge}
                          <div className="min-w-0">
                            <span className="text-sm font-bold text-slate-800 dark:text-slate-200 block truncate max-w-[150px] sm:max-w-[200px]">
                              {entry.name}
                            </span>
                            <span className="text-xxs text-slate-400 font-medium flex items-center gap-1 mt-0.5">
                              <Calendar className="w-3 h-3" />
                              {formatDate(entry.completedAt)}
                            </span>
                          </div>
                        </div>

                        {/* Score and Accuracy percentage */}
                        <div className="text-right">
                          <span className="text-sm font-black text-slate-800 dark:text-slate-200 block">
                            {entry.score} pts
                          </span>
                          <span className="text-xxs text-slate-400 font-bold bg-slate-100 dark:bg-slate-850 px-1.5 py-0.5 rounded-full mt-0.5 inline-block">
                            {entry.percentage}% Accuracy
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Result;
