import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { API_BASE } from "../../config/api";
import {
  ArrowRight,
  Clipboard2Check,
  ClockHistory,
  JournalCheck,
  Lightning,
  Stopwatch,
  Trophy,
} from "react-bootstrap-icons";
import { getTestList } from "../../redux/testSclice";

const TEST_DURATION = 30;

const TestLoby = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const userId = localStorage.getItem("userDetail");
  const [starting, setStarting] = useState(false);
  const [stats, setStats] = useState({ tests: 0, rate: 0 });

  useEffect(() => {
    if (!userId) return;

    axios
      .get(`${API_BASE}/test/${userId}/alltests`)
      .then((res) => {
        const results = res.data || [];
        const totalCorrect = results.reduce((sum, r) => sum + r.correctAnswers, 0);
        const totalQuestions = results.reduce(
          (sum, r) => sum + r.totalQuestions,
          0
        );
        const rate = totalQuestions
          ? Math.round((totalCorrect / totalQuestions) * 100)
          : 0;
        setStats({ tests: results.length, rate });
      })
      .catch(() => setStats({ tests: 0, rate: 0 }));
  }, [userId]);

  const startTest = async () => {
    if (!userId) {
      alert("Please log in to start a test.");
      return;
    }

    setStarting(true);
    try {
      await dispatch(
        getTestList({
          userId,
          timeLimit: TEST_DURATION,
        })
      ).unwrap();
      navigate("/test");
    } catch (err) {
      console.error("Failed to start test:", err);
      alert("Could not start the test. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  const startQuiz = () => {
    navigate("/startquiz");
  };

  return (
    <main className="student-home test-lobby">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="questions-page__hero-inner">
          <div className="questions-page__hero-icon">
            <JournalCheck />
          </div>

          <div className="questions-page__hero-text">
            <p className="student-home__eyebrow">Practice &amp; assess</p>
            <h1 className="student-home__title">
              Tests &amp; <span>Sections</span>
            </h1>
            <p className="student-home__subtitle">
              Choose a full timed exam session or a quick quiz — both pull from
              your question bank so you can prepare with confidence.
            </p>
          </div>

          <div className="student-home__stats">
            <div className="student-home__stat">
              <Trophy />
              <div className="student-home__stat-text">
                <strong>{stats.tests}</strong>
                <span>Tests completed</span>
              </div>
            </div>
            <div className="student-home__stat">
              <Stopwatch />
              <div className="student-home__stat-text">
                <strong>{TEST_DURATION} min</strong>
                <span>Exam duration</span>
              </div>
            </div>
            <div className="student-home__stat student-home__stat--accent">
              <Lightning />
              <div className="student-home__stat-text">
                <strong>{stats.rate}%</strong>
                <span>Success rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="student-home__body">
        <section className="test-lobby__sessions">
          <article className="test-lobby__session test-lobby__session--exam">
            <span className="test-lobby__session-icon">
              <JournalCheck />
            </span>
            <div>
              <h3>Timed exam session</h3>
              <p>
                A full test with a {TEST_DURATION}-minute time limit. Stay
                focused, answer every question, and see your score when you
                finish.
              </p>
              <ul className="test-lobby__features">
                <li>
                  <ClockHistory /> Timed · {TEST_DURATION} minutes
                </li>
                <li>
                  <JournalCheck /> Full question set
                </li>
              </ul>
            </div>
            <button
              type="button"
              className="test-lobby__cta"
              onClick={startTest}
              disabled={starting}
            >
              {starting ? "Starting…" : "Start test"}
              <ArrowRight />
            </button>
          </article>

          <article className="test-lobby__session test-lobby__session--quiz">
            <span className="test-lobby__session-icon">
              <Clipboard2Check />
            </span>
            <div>
              <h3>Quick practice quiz</h3>
              <p>
                A shorter, low-pressure quiz to warm up before an exam or review
                topics you have been studying.
              </p>
              <ul className="test-lobby__features">
                <li>
                  <Lightning /> Fast-paced practice
                </li>
                <li>
                  <Clipboard2Check /> Instant feedback
                </li>
              </ul>
            </div>
            <button
              type="button"
              className="test-lobby__cta"
              onClick={startQuiz}
            >
              Start quiz
              <ArrowRight />
            </button>
          </article>
        </section>

        <section className="student-home__path test-lobby__tips">
          <h2>Before you begin</h2>
          <ol>
            <li>
              <span>1</span>
              Find a quiet place and make sure you have enough time.
            </li>
            <li>
              <span>2</span>
              For timed tests, the clock starts as soon as you begin.
            </li>
            <li>
              <span>3</span>
              Review your results in Analytics after each session.
            </li>
          </ol>
        </section>
      </div>
    </main>
  );
};

export default TestLoby;
