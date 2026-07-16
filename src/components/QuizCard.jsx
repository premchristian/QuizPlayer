/* eslint-disable no-unused-vars */
import { motion } from "framer-motion";
import { BookOpen, Clock, HelpCircle } from "lucide-react";
import { useNavigate } from "react-router-dom";

function QuizCard({ quiz }) {
  const navigate = useNavigate();

  // Color mapping for difficulty levels
  const difficultyColors = {
    Easy: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    Medium: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20",
    Hard: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20",
  };

  const diffColor = difficultyColors[quiz.difficulty] || difficultyColors.Easy;

  // Premium fallback gradient backgrounds for categories
  const categoryGradients = {
    "General Knowledge": "from-cyan-500 to-blue-600",
    "Programming": "from-indigo-500 to-purple-600",
    "Entertainment": "from-pink-500 to-rose-600",
    "Science": "from-emerald-500 to-teal-600",
    "Sports": "from-amber-500 to-orange-600",
  };
  const gradient = categoryGradients[quiz.category] || "from-slate-500 to-slate-600";

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="flex flex-col h-full overflow-hidden border border-slate-100 dark:border-slate-800/80 rounded-2xl bg-white dark:bg-slate-900/40 shadow-md hover:shadow-xl dark:shadow-slate-950/20 dark:hover:shadow-slate-950/40 transition-all duration-300 glass"
    >
      {/* Card Cover Image with Gradient Fallback */}
      <div className="relative h-44 w-full overflow-hidden">
        {/* Placeholder banner containing category as backup */}
        <div className={`absolute inset-0 flex items-center justify-center bg-gradient-to-br ${gradient} text-white/90 font-heading font-extrabold text-xl uppercase tracking-wider`}>
          <span>{quiz.category}</span>
        </div>

        {/* Thumbnail Image */}
        {quiz.thumbnail && (
          <img
            src={quiz.thumbnail}
            alt={quiz.title}
            onError={(e) => {
              e.target.style.display = "none"; // Fallback to category text/gradient if loading fails
            }}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          />
        )}
        
        {/* Category Badge */}
        <span className="absolute bottom-3 left-3 px-2.5 py-1 text-xs font-semibold bg-white/90 dark:bg-slate-900/90 text-slate-800 dark:text-slate-100 rounded-full shadow-sm backdrop-blur-md">
          {quiz.category}
        </span>

        {/* Difficulty Badge */}
        <span className={`absolute top-3 right-3 px-2.5 py-1 text-xs font-bold border rounded-full backdrop-blur-md ${diffColor}`}>
          {quiz.difficulty}
        </span>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-grow p-5">
        <h2 className="text-xl font-bold font-heading text-slate-900 dark:text-slate-50 mb-2 line-clamp-1">
          {quiz.title}
        </h2>
        
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-5 line-clamp-2 flex-grow">
          {quiz.description}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-3 mb-5 border-t border-slate-100 dark:border-slate-800/40 pt-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4 text-primary-500" />
            <span>{quiz.totalQuestions} Questions</span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary-500" />
            <span>{quiz.timePerQuestion}s / Q</span>
          </div>
        </div>

        {/* Action Button */}
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => navigate(`/quiz/${quiz.id}`)}
          className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-primary-600 hover:bg-primary-500 text-white font-semibold text-sm rounded-xl shadow-lg shadow-primary-500/20 dark:shadow-primary-600/10 hover:shadow-primary-500/30 transition-all cursor-pointer"
        >
          <BookOpen className="w-4 h-4" />
          Play Quiz
        </motion.button>
      </div>
    </motion.div>
  );
}

export default QuizCard;