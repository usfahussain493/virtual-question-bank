import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import {
  BarChartLine,
  CheckCircle,
  GraphUp,
  JournalCheck,
  XCircle,
} from "react-bootstrap-icons";
import { API_BASE } from "../../config/api";
import { HOME_CHART } from "../charts/chartTheme";

ChartJS.register(ArcElement, Tooltip, Legend);

const formatScore = (test) => {
  if (!test.totalQuestions) return "—";
  return ((test.correctAnswers / test.totalQuestions) * 100).toFixed(1);
};

const formatDate = (dateStr) => {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const AnalyticsPage = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const userD = localStorage.getItem("userDetail");

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!userD) {
        setError("Please log in to view analytics.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(
          `${API_BASE}/test/${userD}/alltests`
        );

        if (!response.ok) {
          if (response.status === 404) {
            setData([]);
            setError(null);
            return;
          }
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const result = await response.json();
        const sorted = [...result].sort(
          (a, b) => new Date(b.startTime) - new Date(a.startTime)
        );
        setData(sorted);
        setError(null);
      } catch (err) {
        console.error("Error in API call:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [userD]);

  const overallPerformance = useMemo(() => {
    if (!data.length) {
      return { totalQuestions: 0, totalCorrect: 0, totalIncorrect: 0 };
    }
    return {
      totalQuestions: data.reduce((acc, curr) => acc + curr.totalQuestions, 0),
      totalCorrect: data.reduce((acc, curr) => acc + curr.correctAnswers, 0),
      totalIncorrect: data.reduce(
        (acc, curr) => acc + curr.incorrectAnswers,
        0
      ),
    };
  }, [data]);

  const unanswered = Math.max(
    0,
    overallPerformance.totalQuestions -
      (overallPerformance.totalCorrect + overallPerformance.totalIncorrect)
  );

  const successRate = overallPerformance.totalQuestions
    ? Math.round(
        (overallPerformance.totalCorrect / overallPerformance.totalQuestions) *
          100
      )
    : 0;

  const doughnutData = {
    labels: ["Correct", "Incorrect", "Unanswered"],
    datasets: [
      {
        data: [
          overallPerformance.totalCorrect,
          overallPerformance.totalIncorrect,
          unanswered,
        ],
        backgroundColor: [HOME_CHART.teal, HOME_CHART.coral, "#fdba74"],
        hoverBackgroundColor: ["#2dd4bf", "#f97316", "#fcd34d"],
        borderWidth: 0,
        spacing: 2,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "62%",
    plugins: {
      legend: {
        position: "bottom",
        labels: {
          usePointStyle: true,
          pointStyle: "circle",
          padding: 18,
          font: { family: HOME_CHART.font, size: 11 },
          color: "#64748b",
        },
      },
      tooltip: {
        backgroundColor: "#134e4a",
        titleFont: { family: HOME_CHART.font, size: 12, weight: "600" },
        bodyFont: { family: HOME_CHART.font, size: 11 },
        padding: 10,
        cornerRadius: 8,
      },
    },
  };

  return (
    <main className="student-home analytics-page">
      <section className="student-home__hero">
        <div className="student-home__glow student-home__glow--1" />
        <div className="student-home__glow student-home__glow--2" />

        <div className="questions-page__hero-inner">
          <div className="questions-page__hero-icon">
            <GraphUp />
          </div>

          <div className="questions-page__hero-text">
            <p className="student-home__eyebrow">Track your progress</p>
            <h1 className="student-home__title">
              Test <span>Analytics</span>
            </h1>
            <p className="student-home__subtitle">
              Review your exam results, success rate, and session history — see
              how you improve over time.
            </p>
          </div>

          <div className="student-home__stats">
            <div className="student-home__stat">
              <JournalCheck />
              <div className="student-home__stat-text">
                <strong>{data.length}</strong>
                <span>Tests taken</span>
              </div>
            </div>
            <div className="student-home__stat">
              <CheckCircle />
              <div className="student-home__stat-text">
                <strong>{overallPerformance.totalCorrect}</strong>
                <span>Correct answers</span>
              </div>
            </div>
            <div className="student-home__stat student-home__stat--accent">
              <GraphUp />
              <div className="student-home__stat-text">
                <strong>{successRate}%</strong>
                <span>Success rate</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="student-home__body">
        {loading ? (
          <div className="analytics-page__state">
            <div className="questions-page__loader" />
            <p>Loading analytics…</p>
          </div>
        ) : error ? (
          <div className="analytics-page__state">
            <XCircle />
            <p>{error}</p>
          </div>
        ) : data.length === 0 ? (
          <div className="analytics-page__state">
            <BarChartLine />
            <p>No completed tests yet</p>
            <span>
              Finish a test from{" "}
              <Link to="/testlobby">Tests &amp; Sections</Link> to see your
              results here.
            </span>
          </div>
        ) : (
          <>
            <section className="analytics-page__overview">
              <article className="student-home__chart-box analytics-page__chart-box">
                <header>
                  <BarChartLine />
                  <div>
                    <h3>Overall performance</h3>
                    <span>Correct vs incorrect across all sessions</span>
                  </div>
                </header>
                <div className="analytics-page__chart-wrap">
                  <Doughnut data={doughnutData} options={chartOptions} />
                  <div className="analytics-page__chart-center">
                    <strong>{successRate}%</strong>
                    <span>Success</span>
                  </div>
                </div>
                <div className="analytics-page__legend-stats">
                  <div className="analytics-page__mini-stat analytics-page__mini-stat--teal">
                    <CheckCircle />
                    <div>
                      <strong>{overallPerformance.totalCorrect}</strong>
                      <span>Correct</span>
                    </div>
                  </div>
                  <div className="analytics-page__mini-stat analytics-page__mini-stat--coral">
                    <XCircle />
                    <div>
                      <strong>{overallPerformance.totalIncorrect}</strong>
                      <span>Incorrect</span>
                    </div>
                  </div>
                  <div className="analytics-page__mini-stat analytics-page__mini-stat--gold">
                    <JournalCheck />
                    <div>
                      <strong>{unanswered}</strong>
                      <span>Unanswered</span>
                    </div>
                  </div>
                </div>
              </article>
            </section>

            <section className="analytics-page__history">
              <header className="analytics-page__history-header">
                <div>
                  <h2>Session history</h2>
                  <span>
                    {data.length} completed test session
                    {data.length !== 1 ? "s" : ""}
                  </span>
                </div>
              </header>

              <div className="analytics-page__table-wrap">
                <table className="analytics-page__table">
                  <thead>
                    <tr>
                      <th>Test</th>
                      <th>Questions</th>
                      <th>Correct</th>
                      <th>Incorrect</th>
                      <th>Score</th>
                      <th>Started</th>
                      <th>Ended</th>
                    </tr>
                  </thead>
                  <tbody>
                    {data.map((test, index) => {
                      const score = parseFloat(formatScore(test));
                      const scoreClass =
                        score >= 70
                          ? "analytics-page__score--pass"
                          : score >= 40
                            ? "analytics-page__score--mid"
                            : "analytics-page__score--fail";

                      return (
                        <tr key={test.testId}>
                          <td>
                            <span className="analytics-page__test-id">
                              #{index + 1}
                            </span>
                          </td>
                          <td>{test.totalQuestions}</td>
                          <td className="analytics-page__correct">
                            {test.correctAnswers}
                          </td>
                          <td className="analytics-page__incorrect">
                            {test.incorrectAnswers}
                          </td>
                          <td>
                            <span
                              className={`analytics-page__score ${scoreClass}`}
                            >
                              {formatScore(test)}%
                            </span>
                          </td>
                          <td>{formatDate(test.startTime)}</td>
                          <td>{formatDate(test.endTime)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </main>
  );
};

export default AnalyticsPage;
