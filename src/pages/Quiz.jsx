/* eslint-disable no-unused-vars, react-hooks/exhaustive-deps */
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Clock, Volume2, VolumeX, Moon, Sun, AlertTriangle, CheckCircle, XCircle, Play, HelpCircle } from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { useSound } from "../hooks/useSound";
import { shuffleArray } from "../utils/shuffle";

function Quiz() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { darkMode, toggleTheme } = useTheme();
  const { soundEnabled, toggleSound, playSound } = useSound();

  // Quiz data states
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Quiz session states
  const [started, setStarted] = useState(false);
  const [shuffledQuestions, setShuffledQuestions] = useState([]);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [locked, setLocked] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [answers, setAnswers] = useState([]);

  // Game configuration states
  const [shuffleQuestionsToggle, setShuffleQuestionsToggle] = useState(true);
  const [shuffleOptionsToggle, setShuffleOptionsToggle] = useState(true);

  // References
  const timerRef = useRef(null);

  // Load Quiz data
  useEffect(() => {
    fetch("/quiz.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load quiz data");
        return res.json();
      })
      .then((data) => {
        const found = data.quizzes.find((q) => q.id === id);
        if (!found) {
          setError("Quiz not found.");
        } else {
          setQuiz(found);
          setTimeLeft(found.timePerQuestion);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setError("Error loading quiz data.");
        setLoading(false);
      });
  }, [id]);

  const currentQuestion = shuffledQuestions[currentQuestionIdx];

  // Start Quiz handler
  const handleStartQuiz = () => {
    if (!quiz) return;
    
    // Shuffle questions if configured
    let processedQuestions = shuffleQuestionsToggle
      ? shuffleArray(quiz.questions)
      : [...quiz.questions];

    // Shuffle options for each question if configured
    processedQuestions = processedQuestions.map((q) => ({
      ...q,
      shuffledOptions: shuffleOptionsToggle ? shuffleArray(q.options) : [...q.options],
    }));

    setShuffledQuestions(processedQuestions);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setLocked(false);
    setTimeLeft(quiz.timePerQuestion);
    setAnswers([]);
    setStarted(true);
    playSound("correct");
  };

  // Handle Timeout
  const handleTimeUp = () => {
    setLocked(true);
    setSelectedOption(""); // Indicates unanswered
    playSound("incorrect");

    const answerRecord = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      selectedAnswer: null,
      correctAnswer: currentQuestion.correctAnswer,
      explanation: currentQuestion.explanation,
      isCorrect: false,
      points: 0,
    };

    setAnswers((prev) => [...prev, answerRecord]);
  };

  // Select Option handler
  const handleSelectOption = (option) => {
    if (locked) return;
    
    clearInterval(timerRef.current);
    setSelectedOption(option);
    setLocked(true);

    const isCorrect = option === currentQuestion.correctAnswer;
    if (isCorrect) {
      playSound("correct");
    } else {
      playSound("incorrect");
    }

    const answerRecord = {
      questionId: currentQuestion.id,
      question: currentQuestion.question,
      selectedAnswer: option,
      correctAnswer: currentQuestion.correctAnswer,
      explanation: currentQuestion.explanation,
      isCorrect,
      points: isCorrect ? (currentQuestion.points || 10) : 0,
    };

    setAnswers((prev) => [...prev, answerRecord]);
  };

  // Move to next question or complete
  const handleNext = () => {
    if (currentQuestionIdx < shuffledQuestions.length - 1) {
      setCurrentQuestionIdx((prev) => prev + 1);
      setSelectedOption(null);
      setLocked(false);
      setTimeLeft(quiz.timePerQuestion);
    } else {
      // Completed! Go to result screen
      navigate("/result", {
        state: {
          quizId: quiz.id,
          quizTitle: quiz.title,
          answers,
          totalQuestions: shuffledQuestions.length,
          timePerQuestion: quiz.timePerQuestion,
        },
      });
    }
  };

  // Timer Effect (Moved below function declarations to avoid access-before-declaration issues)
  useEffect(() => {
    if (!started || locked || timeLeft <= 0) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          handleTimeUp();
          return 0;
        }
        // Play tick sound for last 5 seconds
        if (prev <= 6) {
          playSound("tick");
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timerRef.current);
  }, [started, locked, currentQuestionIdx, timeLeft]);

  // Keyboard navigation listeners
  useEffect(() => {
    if (!started || !currentQuestion) return;

    const handleKeyDown = (e) => {
      // Option Selection: Keys 1, 2, 3, 4
      if (!locked) {
        const optionKeys = ["1", "2", "3", "4"];
        if (optionKeys.includes(e.key)) {
          const index = parseInt(e.key) - 1;
          if (index < currentQuestion.shuffledOptions.length) {
            handleSelectOption(currentQuestion.shuffledOptions[index]);
          }
          return;
        }

        // Keys A, B, C, D
        const letterKeys = ["a", "b", "c", "d", "A", "B", "C", "D"];
        const letterIdx = letterKeys.indexOf(e.key) % 4;
        if (letterIdx !== -1 && letterIdx < currentQuestion.shuffledOptions.length) {
          handleSelectOption(currentQuestion.shuffledOptions[letterIdx]);
        }
      } else {
        // Advanced: Press Enter or Space to go to next question
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault(); // Stop spacebar scrolling
          handleNext();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [started, currentQuestionIdx, locked, shuffledQuestions]);

  // Exit Quiz dialog
  const handleExitQuiz = () => {
    if (started) {
      const confirmExit = window.confirm(
        "Are you sure you want to exit the quiz? Your current score and progress will be lost."
      );
      if (confirmExit) {
        navigate("/");
      }
    } else {
      navigate("/");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-slate-200 dark:border-slate-800" />
          <div className="absolute inset-0 rounded-full border-4 border-t-primary-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (error || !quiz) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 px-4">
        <div className="text-center p-6 border border-slate-100 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-xl max-w-md">
          <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Error Occurred</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">{error || "Unable to find quiz details."}</p>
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

  // Visual percentages
  const progressPercent = started
    ? ((currentQuestionIdx + (locked ? 1 : 0)) / shuffledQuestions.length) * 100
    : 0;

  const timerPercent = (timeLeft / quiz.timePerQuestion) * 100;

  return (
    <div className="min-h-screen pb-16 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-50 transition-colors duration-300">
      {/* Background shapes */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary-400/5 dark:bg-primary-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-indigo-400/5 dark:bg-indigo-500/5 rounded-full filter blur-3xl -z-10 pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 dark:border-slate-900 bg-white/70 dark:bg-slate-950/70 backdrop-blur-md">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <button
            onClick={handleExitQuiz}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit Quiz</span>
          </button>

          <span className="text-base font-extrabold font-heading text-slate-800 dark:text-slate-200 truncate max-w-[200px] sm:max-w-xs">
            {quiz.title}
          </span>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleSound}
              className="p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 transition-colors cursor-pointer"
            >
              {soundEnabled ? <Volume2 className="w-4.5 h-4.5 text-primary-500" /> : <VolumeX className="w-4.5 h-4.5" />}
            </button>
            <button
              onClick={toggleTheme}
              className="p-2 rounded-lg border border-slate-100 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-500 transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5 text-amber-400" /> : <Moon className="w-4.5 h-4.5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="max-w-3xl mx-auto px-4 pt-8">
        <AnimatePresence mode="wait">
          {!started ? (
            /* ================= START SCREEN ================= */
            <motion.div
              key="start-screen"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/30 rounded-3xl p-6 sm:p-8 shadow-xl glass"
            >
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-primary-600 to-indigo-600 flex items-center justify-center text-white mb-5 shadow-lg shadow-primary-500/20">
                  <Play className="w-8 h-8 fill-current ml-1" />
                </div>
                
                <h1 className="text-2xl sm:text-3xl font-extrabold font-heading mb-2">{quiz.title}</h1>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-md">{quiz.description}</p>
                
                {/* Meta details */}
                <div className="grid grid-cols-3 gap-4 border-y border-slate-100 dark:border-slate-800 py-4 w-full mb-6 text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-400">
                  <div>
                    <span className="block text-xs font-normal text-slate-400 mb-1">Category</span>
                    {quiz.category}
                  </div>
                  <div>
                    <span className="block text-xs font-normal text-slate-400 mb-1">Difficulty</span>
                    <span className={quiz.difficulty === "Easy" ? "text-emerald-500" : quiz.difficulty === "Medium" ? "text-amber-500" : "text-rose-500"}>
                      {quiz.difficulty}
                    </span>
                  </div>
                  <div>
                    <span className="block text-xs font-normal text-slate-400 mb-1">Duration</span>
                    {quiz.totalQuestions * quiz.timePerQuestion}s total
                  </div>
                </div>

                {/* Configurations */}
                <div className="w-full text-left space-y-4 mb-8 bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl border border-slate-100 dark:border-slate-800/80">
                  <h3 className="text-sm font-bold text-slate-700 dark:text-slate-350">Quiz Options</h3>
                  
                  {/* Shuffle Questions */}
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="block text-sm font-semibold">Shuffle Questions</span>
                      <span className="text-xs text-slate-400">Randomize question order each time you play.</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shuffleQuestionsToggle}
                        onChange={(e) => setShuffleQuestionsToggle(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>

                  {/* Shuffle Options */}
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-800/40 pt-3">
                    <div>
                      <span className="block text-sm font-semibold">Shuffle Answer Options</span>
                      <span className="text-xs text-slate-400">Shuffle the A, B, C, D option layout.</span>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={shuffleOptionsToggle}
                        onChange={(e) => setShuffleOptionsToggle(e.target.checked)}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-slate-200 dark:bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-350 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary-600"></div>
                    </label>
                  </div>
                </div>

                <button
                  onClick={handleStartQuiz}
                  className="w-full py-4 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold text-base shadow-lg shadow-primary-500/20 cursor-pointer flex items-center justify-center gap-2"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Start Quiz Now
                </button>
              </div>
            </motion.div>
          ) : (
            /* ================= LIVE PLAYER ================= */
            <motion.div
              key="live-player"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-6"
            >
              {/* Question Count & Progress Info */}
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold text-slate-500">
                <span className="bg-slate-100 dark:bg-slate-900 px-3 py-1.5 rounded-full">
                  Question {currentQuestionIdx + 1} of {shuffledQuestions.length}
                </span>
                
                {/* Timer Display */}
                <div
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border transition-all ${
                    timeLeft <= 5
                      ? "bg-rose-500/10 text-rose-500 border-rose-500/20 animate-pulse font-black"
                      : "bg-primary-500/10 text-primary-600 dark:text-primary-400 border-primary-500/20"
                  }`}
                >
                  <Clock className={`w-4 h-4 ${timeLeft <= 5 ? "animate-spin" : ""}`} />
                  <span>{timeLeft}s remaining</span>
                </div>
              </div>

              {/* Progress and Timer Bars */}
              <div className="space-y-2">
                {/* Quiz Progress Bar */}
                <div className="w-full h-2.5 bg-slate-200 dark:bg-slate-800/80 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-primary-500 to-indigo-500 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progressPercent}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
                
                {/* Timer Bar */}
                <div className="w-full h-1 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-1000 ease-linear rounded-full ${
                      timeLeft <= 5 ? "bg-rose-500" : "bg-primary-500"
                    }`}
                    style={{ width: `${timerPercent}%` }}
                  />
                </div>
              </div>

              {/* Question Card */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentQuestionIdx}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  className="border border-slate-100 dark:border-slate-900 bg-white dark:bg-slate-900/30 rounded-3xl p-6 sm:p-8 shadow-xl glass relative overflow-hidden"
                >
                  {/* Floating Quiz Category Icon */}
                  <div className="absolute top-4 right-4 text-slate-100 dark:text-slate-800/20 pointer-events-none">
                    <HelpCircle className="w-20 h-20" />
                  </div>

                  {/* Question Text */}
                  <h2 className="text-xl sm:text-2xl font-bold font-heading mb-6 pr-12 relative z-10 leading-snug">
                    {currentQuestion.question}
                  </h2>

                  {/* Options List */}
                  <div className="grid grid-cols-1 gap-3 relative z-10">
                    {currentQuestion.shuffledOptions.map((option, idx) => {
                      const letter = ["A", "B", "C", "D"][idx];
                      const isSelected = selectedOption === option;
                      const isCorrect = option === currentQuestion.correctAnswer;
                      const isWrong = isSelected && !isCorrect;

                      // Decide option style
                      let optionStyle = "border-slate-150 dark:border-slate-800 bg-white hover:bg-slate-50 dark:bg-slate-900/40 dark:hover:bg-slate-800/40 hover:scale-[1.005]";
                      let badgeStyle = "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300";

                      if (locked) {
                        optionStyle = "border-slate-100 dark:border-slate-850 opacity-60";
                        if (isCorrect) {
                          optionStyle = "border-emerald-500 bg-emerald-500/10 text-emerald-950 dark:text-emerald-350 shadow-md shadow-emerald-500/10 scale-[1.01] opacity-100";
                          badgeStyle = "bg-emerald-500 text-white";
                        } else if (isWrong) {
                          optionStyle = "border-rose-500 bg-rose-50/50 dark:bg-rose-950/20 text-rose-950 dark:text-rose-350 opacity-100";
                          badgeStyle = "bg-rose-500 text-white";
                        } else if (isSelected) {
                          optionStyle = "border-slate-400 bg-slate-100 dark:bg-slate-850 opacity-100";
                        }
                      } else if (isSelected) {
                        optionStyle = "border-primary-500 bg-primary-500/10 text-primary-950 dark:text-primary-350 scale-[1.01]";
                        badgeStyle = "bg-primary-500 text-white";
                      }

                      return (
                        <button
                          key={idx}
                          disabled={locked}
                          onClick={() => handleSelectOption(option)}
                          className={`w-full text-left p-4.5 border-2 rounded-2xl flex items-center justify-between font-semibold transition-all duration-200 group text-sm sm:text-base cursor-pointer ${optionStyle}`}
                        >
                          <div className="flex items-center gap-4">
                            <span className={`w-8 h-8 rounded-xl font-heading font-black text-sm flex items-center justify-center transition-all ${badgeStyle}`}>
                              {letter}
                            </span>
                            <span className="flex-1 leading-snug">{option}</span>
                          </div>
                          
                          {/* Visual Indicator Icons */}
                          {locked && (
                            <div>
                              {isCorrect && <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />}
                              {isWrong && <XCircle className="w-5 h-5 text-rose-500 shrink-0" />}
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Keyboard navigation helper */}
                  {!locked && (
                    <div className="mt-4 text-center text-xs text-slate-400 font-medium">
                      Tip: Press <kbd className="px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-800">1</kbd>-<kbd className="px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-800">4</kbd> or <kbd className="px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-800">A</kbd>-<kbd className="px-1.5 py-0.5 border border-slate-200 dark:border-slate-700 rounded bg-slate-50 dark:bg-slate-800">D</kbd> on your keyboard.
                    </div>
                  )}

                  {/* Answer Explanation Panel */}
                  <AnimatePresence>
                    {locked && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-6 border-t border-slate-100 dark:border-slate-850 pt-5 text-left overflow-hidden"
                      >
                        <h4 className="text-xs font-black uppercase text-slate-400 tracking-wider mb-1.5">Explanation</h4>
                        <p className="text-sm text-slate-600 dark:text-slate-350 leading-relaxed font-medium">
                          {currentQuestion.explanation || "No explanation provided for this question."}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>

              {/* Action Button Controls */}
              <div className="flex justify-end gap-3">
                {/* Auto transition indicator when timed out */}
                {locked && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={handleNext}
                    className="py-3.5 px-7 bg-primary-600 hover:bg-primary-500 text-white rounded-xl font-bold text-sm shadow-lg shadow-primary-500/20 transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>
                      {currentQuestionIdx < shuffledQuestions.length - 1 ? "Next Question" : "Finish & View Results"}
                    </span>
                  </motion.button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

export default Quiz;
