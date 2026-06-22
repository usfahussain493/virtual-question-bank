import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { API_BASE } from "../../config/api";
import {
  ArrowRight,
  CheckCircle,
  JournalBookmark,
  Lightning,
  PatchQuestion,
  Trophy,
  XCircle,
} from "react-bootstrap-icons";
import { isAnswerCorrect } from "../../utils/answerMatch";

const OPTION_LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const QuizComponent = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [question, setQuestion] = useState(null);
  const [userResponse, setUserResponse] = useState("");
  const [feedback, setFeedback] = useState("");
  const [isCorrect, setIsCorrect] = useState(null);
  const [isTestCompleted, setIsTestCompleted] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const { data } = await axios.get(`${API_BASE}/questions`);
        const filteredQuestions = data.filter(
          (q) => q.questionType === "MCQ" && q.options?.length > 0
        );
        setQuestions(filteredQuestions);
        if (filteredQuestions.length > 0) {
          setQuestion(filteredQuestions[0]);
        }
      } catch (error) {
        console.error("Error fetching questions:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, []);

  const handleAnswer = () => {
    if (!userResponse.trim() || !question || feedback) return;

    const correct = isAnswerCorrect(
      userResponse,
      question.correctAnswer,
      question.questionType
    );
    setIsCorrect(correct);
    setFeedback(
      correct
        ? "Correct answer!"
        : `Incorrect. The correct answer is: ${question.correctAnswer}`
    );
  };

  const handleNextQuestion = () => {
    const nextIndex = currentIndex + 1;

    if (nextIndex < questions.length) {
      setCurrentIndex(nextIndex);
      setQuestion(questions[nextIndex]);
      setUserResponse("");
      setFeedback("");
      setIsCorrect(null);
    } else {
      setIsTestCompleted(true);
    }
  };

  const progress = questions.length
    ? Math.round(((currentIndex + 1) / questions.length) * 100)
    : 0;

  const getOptionClass = (option) => {
    const classes = ["quiz-page__option"];
    if (userResponse === option) classes.push("quiz-page__option--selected");
    if (feedback) {
      if (option === question.correctAnswer) {
        classes.push("quiz-page__option--correct");
      } else if (userResponse === option && !isCorrect) {
        classes.push("quiz-page__option--wrong");
      }
      classes.push("quiz-page__option--locked");
    }
    return classes.join(" ");
  };

  return (
    <main className="student-home quiz-page">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="questions-page__hero-inner">
          <div className="questions-page__hero-icon">
            <Lightning />
          </div>

          <div className="questions-page__hero-text">
            <p className="student-home__eyebrow">Quick practice</p>
            <h1 className="student-home__title">
              MCQ <span>Quiz</span>
            </h1>
            <p className="student-home__subtitle">
              Answer one question at a time, check your response, and move
              through the full question bank at your own pace.
            </p>
          </div>

          {!loading && questions.length > 0 && !isTestCompleted && (
            <div className="student-home__stats">
              <div className="student-home__stat">
                <PatchQuestion />
                <div className="student-home__stat-text">
                  <strong>
                    {currentIndex + 1}/{questions.length}
                  </strong>
                  <span>Question</span>
                </div>
              </div>
              <div className="student-home__stat student-home__stat--accent">
                <JournalBookmark />
                <div className="student-home__stat-text">
                  <strong>{progress}%</strong>
                  <span>Progress</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <div className="student-home__body">
        {loading ? (
          <div className="analytics-page__state">
            <div className="questions-page__loader" />
            <p>Loading quiz…</p>
          </div>
        ) : questions.length === 0 ? (
          <div className="analytics-page__state">
            <PatchQuestion />
            <p>No MCQ questions available</p>
            <span>
              Add questions from the admin panel or browse{" "}
              <Link to="/question">Question Bank</Link>.
            </span>
          </div>
        ) : isTestCompleted ? (
          <section className="quiz-page__complete">
            <div className="quiz-page__complete-icon">
              <Trophy />
            </div>
            <h2>Quiz completed!</h2>
            <p>
              You finished all {questions.length} questions. Great work — keep
              practicing to improve your score.
            </p>
            <div className="quiz-page__actions">
              <Link
                to="/testlobby"
                className="result-page__btn result-page__btn--ghost"
              >
                Back to tests
              </Link>
              <Link
                to="/"
                className="result-page__btn result-page__btn--primary"
              >
                Go to dashboard
                <ArrowRight />
              </Link>
            </div>
          </section>
        ) : (
          <section className="quiz-page__card">
            <header className="quiz-page__card-head">
              <span className="quiz-page__badge">
                Question {currentIndex + 1}
              </span>
              <div className="quiz-page__progress">
                <div
                  className="quiz-page__progress-bar"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </header>

            <h2 className="quiz-page__question">{question.questionText}</h2>

            <div className="quiz-page__options" role="radiogroup">
              {question.options.map((option, index) => (
                <label
                  key={`${option}-${index}`}
                  className={getOptionClass(option)}
                >
                  <input
                    type="radio"
                    name="response"
                    value={option}
                    checked={userResponse === option}
                    disabled={Boolean(feedback)}
                    onChange={(e) => setUserResponse(e.target.value)}
                  />
                  <span className="quiz-page__option-letter">
                    {OPTION_LETTERS[index] || index + 1}
                  </span>
                  <span className="quiz-page__option-text">{option}</span>
                  {feedback && option === question.correctAnswer && (
                    <CheckCircle className="quiz-page__option-icon" />
                  )}
                  {feedback &&
                    userResponse === option &&
                    !isCorrect &&
                    option !== question.correctAnswer && (
                      <XCircle className="quiz-page__option-icon" />
                    )}
                </label>
              ))}
            </div>

            {feedback && (
              <div
                className={`quiz-page__feedback quiz-page__feedback--${
                  isCorrect ? "correct" : "wrong"
                }`}
              >
                {isCorrect ? <CheckCircle /> : <XCircle />}
                <span>{feedback}</span>
              </div>
            )}

            <div className="quiz-page__actions">
              <button
                type="button"
                className="quiz-page__btn quiz-page__btn--submit"
                onClick={handleAnswer}
                disabled={!userResponse.trim() || Boolean(feedback)}
              >
                Submit answer
              </button>
              <button
                type="button"
                className="quiz-page__btn quiz-page__btn--next"
                onClick={handleNextQuestion}
                disabled={!feedback}
              >
                {currentIndex < questions.length - 1
                  ? "Next question"
                  : "Finish quiz"}
                <ArrowRight />
              </button>
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

export default QuizComponent;
