/* eslint-disable no-unused-vars */
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Moon, Sun, Volume2, VolumeX, Sparkles, AlertCircle } from "lucide-react";
import QuizCard from "../components/QuizCard";
import { useTheme } from "../context/ThemeContext";
import { useSound } from "../hooks/useSound";

function Home() {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedDifficulty, setSelectedDifficulty] = useState("All");

  const { darkMode, toggleTheme } = useTheme();
  const { soundEnabled, toggleSound, playSound } = useSound();

  useEffect(() => {
    fetch("/quiz.json")
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load quiz data");
        }
        return response.json();
      })
      .then((data) => {
        setQuizzes(data.quizzes);
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Could not load quiz questions. Please check public/quiz.json.");
        setLoading(false);
      });
  }, []);

  // Extract unique categories for filter pills
  const categories = ["All", ...new Set(quizzes.map((q) => q.category))];

  // Filtering logic
  const filteredQuizzes = quizzes.filter((quiz) => {
    const matchesSearch =
      quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      quiz.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "All" || quiz.category === selectedCategory;

    const matchesDifficulty =
      selectedDifficulty === "All" || quiz.difficulty === selectedDifficulty;

    return matchesSearch && matchesCategory && matchesDifficulty;
  });

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedCategory("All");
    setSelectedDifficulty("All");
    playSound("correct");
  };

  const handlePlaySoundFeedback = () => {
    toggleSound();
    // Play a brief chime if enabling
    if (!soundEnabled) {
      setTimeout(() => {
        playSound("correct");
      }, 50);
    }
  };

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 transition-colors duration-300">
      {/* Decorative gradient blur background blobs */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-400/10 dark:bg-primary-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />
      <div className="absolute top-40 right-1/4 w-96 h-96 bg-pink-400/10 dark:bg-purple-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-primary-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <span className="text-xl font-black font-heading tracking-tight bg-gradient-to-r from-primary-600 via-indigo-600 to-purple-600 dark:from-primary-400 dark:to-purple-400 bg-clip-text text-transparent">
              QuizPlayer
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* Audio Toggle */}
            <button
              onClick={handlePlaySoundFeedback}
              className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
              title={soundEnabled ? "Mute sounds" : "Unmute sounds"}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5 text-primary-500" /> : <VolumeX className="w-5 h-5" />}
            </button>

            {/* Dark Mode Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:bg-slate-50 dark:hover:bg-slate-800/80 text-slate-600 dark:text-slate-300 transition-all cursor-pointer"
              title={darkMode ? "Switch to light mode" : "Switch to dark mode"}
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">

        {/* Hero Section */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <motion.h1
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl sm:text-5xl font-extrabold font-heading tracking-tight mb-4"
          >
            Ready to test your{" "}
            <span className="bg-gradient-to-r from-primary-500 to-indigo-500 bg-clip-text text-transparent">
              knowledge?
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-slate-500 dark:text-slate-400 text-lg"
          >
            Select a category, choose your difficulty, and challenge yourself with interactive quizzes.
          </motion.p>
        </div>

        {/* Filters Panel */}
        <section className="mb-8 p-5 border border-slate-100 dark:border-slate-900 rounded-2xl bg-white dark:bg-slate-900/20 shadow-sm glass">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full md:max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search quizzes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-11 pr-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:text-slate-100 placeholder-slate-400 transition-all"
              />
            </div>

            {/* Difficulty Dropdown */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-sm font-medium text-slate-500 dark:text-slate-400 whitespace-nowrap">
                Difficulty:
              </span>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
                className="w-full md:w-auto px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800/80 rounded-xl text-sm font-medium focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 dark:text-slate-100 cursor-pointer transition-all"
              >
                <option value="All">All Levels</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
              </select>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="mt-5 border-t border-slate-100 dark:border-slate-800/50 pt-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    playSound("tick");
                  }}
                  className={`px-4 py-2 text-xs font-semibold rounded-full border transition-all cursor-pointer ${selectedCategory === category
                      ? "bg-primary-600 border-primary-600 text-white shadow-md shadow-primary-500/20"
                      : "bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-350"
                    }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Quiz Grid Area */}
        {loading ? (
          /* Loading State */
          <div className="py-20 flex flex-col items-center justify-center">
            <div className="relative w-12 h-12">
              <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-800" />
              <div className="absolute inset-0 rounded-full border-4 border-t-primary-600 animate-spin" />
            </div>
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400 font-medium">
              Loading available quizzes...
            </p>
          </div>
        ) : error ? (
          /* Error State */
          <div className="py-16 text-center max-w-md mx-auto border border-rose-200 dark:border-rose-950 bg-rose-50/50 dark:bg-rose-950/10 rounded-2xl p-6">
            <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-4 animate-bounce" />
            <h3 className="text-lg font-bold mb-2">Error Loading Data</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mb-4">{error}</p>
          </div>
        ) : (
          /* Quiz Listing */
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-bold font-heading text-slate-600 dark:text-slate-400">
                Found {filteredQuizzes.length} {filteredQuizzes.length === 1 ? "Quiz" : "Quizzes"}
              </h2>
              {(searchQuery || selectedCategory !== "All" || selectedDifficulty !== "All") && (
                <button
                  onClick={handleClearFilters}
                  className="text-xs font-semibold text-primary-600 dark:text-primary-400 hover:underline cursor-pointer"
                >
                  Clear all filters
                </button>
              )}
            </div>

            <motion.div
              layout
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              <AnimatePresence mode="popLayout">
                {filteredQuizzes.map((quiz) => (
                  <QuizCard key={quiz.id} quiz={quiz} />
                ))}
              </AnimatePresence>
            </motion.div>

            {/* Empty State */}
            {filteredQuizzes.length === 0 && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-16 text-center border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl max-w-md mx-auto"
              >
                <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-900 flex items-center justify-center mx-auto mb-4">
                  <Search className="w-6 h-6 text-slate-400" />
                </div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50 mb-2">
                  No Quizzes Found
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 px-4">
                  No quizzes match your current combination of keywords, category, or difficulty.
                </p>
                <button
                  onClick={handleClearFilters}
                  className="px-5 py-2.5 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl transition-all cursor-pointer shadow-md shadow-primary-500/10"
                >
                  Clear Filters & Reset
                </button>
              </motion.div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default Home;