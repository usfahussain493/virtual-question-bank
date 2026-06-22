import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import axios from "axios";
import { API_BASE } from "../../config/api";
import {
  ArrowRight,
  BarChartLine,
  Clipboard2Check,
  GraphUp,
  Headset,
  JournalCheck,
  PatchQuestion,
  Trophy,
} from "react-bootstrap-icons";
import ProfilePictureUpload from "../profile/ProfilePictureUpload";
import AllTestsChart from "../charts/AllTestsChart";
import AllTestsLineChart from "../charts/AllTestsLineChart";

const QUICK_ACTIONS = [
  {
    to: "/question",
    title: "Questions",
    desc: "Browse the full question bank",
    icon: PatchQuestion,
    tone: "teal",
  },
  {
    to: "/startquiz",
    title: "Quick Quiz",
    desc: "Practice with a short quiz",
    icon: Clipboard2Check,
    tone: "violet",
  },
  {
    to: "/testlobby",
    title: "Exam Sessions",
    desc: "Start a timed test session",
    icon: JournalCheck,
    tone: "coral",
  },
  {
    to: "/analytics",
    title: "Analytics",
    desc: "Track your performance",
    icon: GraphUp,
    tone: "blue",
  },
];

const Home = () => {
  const user = useSelector((state) => state.auth.user);
  const userId = user?._id || localStorage.getItem("userDetail");
  const displayName = user?.username || "Student";
  const [stats, setStats] = useState({ tests: 0, correct: 0, rate: 0 });

  useEffect(() => {
    if (!userId) return;

    axios
      .get(`${API_BASE}/test/${userId}/alltests`)
      .then((res) => {
        const results = res.data || [];
        const totalCorrect = results.reduce((sum, r) => sum + r.correctAnswers, 0);
        const totalQuestions = results.reduce((sum, r) => sum + r.totalQuestions, 0);
        const rate = totalQuestions
          ? Math.round((totalCorrect / totalQuestions) * 100)
          : 0;

        setStats({
          tests: results.length,
          correct: totalCorrect,
          rate,
        });
      })
      .catch(() => setStats({ tests: 0, correct: 0, rate: 0 }));
  }, [userId]);

  const openChat = () => {
    window.dispatchEvent(new CustomEvent("open-support-chat"));
  };

  return (
    <main className="student-home">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="student-home__hero-inner">
          <div className="student-home__profile">
            <ProfilePictureUpload size="hero" />
          </div>

          <div className="student-home__intro">
            <p className="student-home__eyebrow">Virtual Question Bank</p>
            <h1 className="student-home__title">
              Welcome, <span>{displayName}</span>
            </h1>
            <p className="student-home__subtitle">
              Prepare smarter with quizzes, timed exams, and live performance
              insights — all in one place.
            </p>
          </div>

          <div className="student-home__stats">
            <div className="student-home__stat">
              <Trophy />
              <div className="student-home__stat-text">
                <strong>{stats.tests}</strong>
                <span>Tests done</span>
              </div>
            </div>
            <div className="student-home__stat">
              <JournalCheck />
              <div className="student-home__stat-text">
                <strong>{stats.correct}</strong>
                <span>Correct answers</span>
              </div>
            </div>
            <div className="student-home__stat student-home__stat--accent">
              <GraphUp />
              <div className="student-home__stat-text">
                <strong>{stats.rate}%</strong>
                <span>Success rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="student-home__body">
        <section className="student-home__actions">
          {QUICK_ACTIONS.map(({ to, title, desc, icon: Icon, tone }) => (
            <Link
              key={to}
              to={to}
              className={`student-home__card student-home__card--${tone}`}
            >
              <span className="student-home__card-icon">
                <Icon />
              </span>
              <div>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
              <ArrowRight className="student-home__card-arrow" />
            </Link>
          ))}
        </section>

        <section className="student-home__row">
          <button
            type="button"
            className="student-home__help"
            onClick={openChat}
          >
            <span className="student-home__help-icon">
              <Headset />
            </span>
            <div>
              <strong>Need help?</strong>
              <p>Chat with support about tests, quizzes, or your account.</p>
            </div>
            <span className="student-home__help-cta">
              Live chat <ArrowRight />
            </span>
          </button>

          <div className="student-home__path">
            <h2>Your study path</h2>
            <ol>
              <li>
                <span>1</span>
                <Link to="/question">Explore the question bank</Link>
              </li>
              <li>
                <span>2</span>
                <Link to="/startquiz">Take a quick practice quiz</Link>
              </li>
              <li>
                <span>3</span>
                <Link to="/testlobby">Complete a full exam session</Link>
              </li>
            </ol>
          </div>
        </section>

        <section className="student-home__charts">
          <article className="student-home__chart-box">
            <header>
              <BarChartLine />
              <div>
                <h3>Exam results</h3>
                <span>Pass vs fail by session</span>
              </div>
            </header>
            <div className="student-home__chart-area">
              <AllTestsChart userId={userId} />
            </div>
          </article>

          <article className="student-home__chart-box">
            <header>
              <GraphUp />
              <div>
                <h3>Score trend</h3>
                <span>Your progress over time</span>
              </div>
            </header>
            <div className="student-home__chart-area">
              <AllTestsLineChart userId={userId} />
            </div>
          </article>
        </section>
      </div>
    </main>
  );
};

export default Home;
