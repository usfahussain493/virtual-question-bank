import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config/api";
import {
  Book,
  Funnel,
  JournalBookmark,
  PatchQuestion,
  Search,
} from "react-bootstrap-icons";

const DIFFICULTY_LABELS = {
  easy: "Easy",
  medium: "Medium",
  hard: "Hard",
};

const Questions = () => {
  const [questions, setQuestions] = useState([]);
  const [filteredQuestions, setFilteredQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTopic, setSelectedTopic] = useState("");
  const [selectedDifficulty, setSelectedDifficulty] = useState("");

  useEffect(() => {
    axios
      .get(`${API_BASE}/questions`)
      .then((response) => {
        const list = response.data || [];
        setQuestions(list);
        setFilteredQuestions(list);
      })
      .catch((error) => {
        console.error("Error fetching questions:", error);
      })
      .finally(() => setLoading(false));
  }, []);

  const subjects = useMemo(
    () => [...new Set(questions.map((q) => q.subject).filter(Boolean))].sort(),
    [questions]
  );

  const topics = useMemo(() => {
    const pool = selectedSubject
      ? questions.filter((q) => q.subject === selectedSubject)
      : questions;
    return [...new Set(pool.map((q) => q.topic).filter(Boolean))].sort();
  }, [questions, selectedSubject]);

  const applyFilters = () => {
    let filtered = questions;

    if (searchKeyword.trim()) {
      const kw = searchKeyword.trim().toLowerCase();
      filtered = filtered.filter((q) =>
        q.questionText.toLowerCase().includes(kw)
      );
    }

    if (selectedSubject) {
      filtered = filtered.filter((q) => q.subject === selectedSubject);
    }

    if (selectedTopic) {
      filtered = filtered.filter((q) => q.topic === selectedTopic);
    }

    if (selectedDifficulty) {
      filtered = filtered.filter(
        (q) => q.difficultyLevel === selectedDifficulty
      );
    }

    setFilteredQuestions(filtered);
  };

  const clearFilters = () => {
    setSearchKeyword("");
    setSelectedSubject("");
    setSelectedTopic("");
    setSelectedDifficulty("");
    setFilteredQuestions(questions);
  };

  const hasActiveFilters =
    searchKeyword || selectedSubject || selectedTopic || selectedDifficulty;

  return (
    <main className="student-home questions-page">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="questions-page__hero-inner">
          <div className="questions-page__hero-icon">
            <PatchQuestion />
          </div>

          <div className="questions-page__hero-text">
            <p className="student-home__eyebrow">Browse &amp; practice</p>
            <h1 className="student-home__title">
              Question <span>Bank</span>
            </h1>
            <p className="student-home__subtitle">
              Search by keyword, subject, topic, or difficulty — explore every
              MCQ in the bank before your next quiz or exam.
            </p>
          </div>

          <div className="student-home__stats">
            <div className="student-home__stat">
              <JournalBookmark />
              <div className="student-home__stat-text">
                <strong>{questions.length}</strong>
                <span>Total questions</span>
              </div>
            </div>
            <div className="student-home__stat">
              <Book />
              <div className="student-home__stat-text">
                <strong>{subjects.length}</strong>
                <span>Subjects</span>
              </div>
            </div>
            <div className="student-home__stat student-home__stat--accent">
              <Search />
              <div className="student-home__stat-text">
                <strong>{filteredQuestions.length}</strong>
                <span>Showing now</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="student-home__body">
        <section className="questions-page__filters">
          <header>
            <Funnel />
            <div>
              <h3>Filter questions</h3>
              <span>Refine the list to find what you need</span>
            </div>
          </header>

          <div className="questions-page__filters-grid">
            <label className="questions-page__field">
              <span>Search by keyword</span>
              <div className="questions-page__input-wrap">
                <Search />
                <input
                  type="text"
                  placeholder="e.g. HTML, database…"
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && applyFilters()}
                />
              </div>
            </label>

            <label className="questions-page__field">
              <span>Subject</span>
              <select
                value={selectedSubject}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setSelectedTopic("");
                }}
              >
                <option value="">All subjects</option>
                {subjects.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </label>

            <label className="questions-page__field">
              <span>Topic</span>
              <select
                value={selectedTopic}
                onChange={(e) => setSelectedTopic(e.target.value)}
              >
                <option value="">All topics</option>
                {topics.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>

            <label className="questions-page__field">
              <span>Difficulty</span>
              <select
                value={selectedDifficulty}
                onChange={(e) => setSelectedDifficulty(e.target.value)}
              >
                <option value="">All levels</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>
            </label>
          </div>

          <div className="questions-page__filter-actions">
            <button
              type="button"
              className="questions-page__btn questions-page__btn--primary"
              onClick={applyFilters}
            >
              <Funnel />
              Apply filters
            </button>
            {hasActiveFilters && (
              <button
                type="button"
                className="questions-page__btn questions-page__btn--ghost"
                onClick={clearFilters}
              >
                Clear all
              </button>
            )}
          </div>
        </section>

        <section className="questions-page__results">
          {loading ? (
            <div className="questions-page__state">
              <div className="questions-page__loader" />
              <p>Loading questions…</p>
            </div>
          ) : filteredQuestions.length === 0 ? (
            <div className="questions-page__state">
              <PatchQuestion />
              <p>No questions found</p>
              <span>Try adjusting your filters or clear them to see all</span>
            </div>
          ) : (
            <ul className="questions-page__list">
              {filteredQuestions.map((question) => (
                <li key={question._id} className="questions-page__card">
                  <div className="questions-page__card-meta">
                    <span className="questions-page__type">
                      {question.questionType}
                    </span>
                    <span className="questions-page__tag">
                      {question.subject}
                    </span>
                    <span className="questions-page__tag questions-page__tag--muted">
                      {question.topic}
                    </span>
                    <span
                      className={`questions-page__difficulty questions-page__difficulty--${question.difficultyLevel}`}
                    >
                      {DIFFICULTY_LABELS[question.difficultyLevel] ||
                        question.difficultyLevel}
                    </span>
                  </div>

                  <p className="questions-page__question-text">
                    {question.questionText}
                  </p>

                  {question.questionType === "MCQ" &&
                    Array.isArray(question.options) && (
                      <ul className="questions-page__options">
                        {question.options.map((option, index) => (
                          <li key={index}>
                            <span className="questions-page__option-letter">
                              {String.fromCharCode(97 + index)}
                            </span>
                            <span>{option}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
};

export default Questions;
