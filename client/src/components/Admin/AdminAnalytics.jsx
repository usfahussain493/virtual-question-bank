import React, { useEffect, useState, useMemo } from "react";
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useParams } from "react-router-dom";
import { API_BASE } from "../../config/api";

ChartJS.register(ArcElement, Tooltip, Legend);

const AdminAnalytics = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { userId } = useParams(); // Get userId from the route params

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true); // Show loading indicator
        const response = await fetch(
          `${API_BASE}/test/${userId}/alltests`
        );

        if (!response.ok) {
          if (response.status === 404) {
            setData([]);
            return;
          }
          throw new Error(`Failed to fetch data: ${response.status}`);
        }

        const result = await response.json();
        const sortedData = result
          .sort((a, b) => new Date(b.startTime) - new Date(a.startTime))
          .slice(0, 10);

        setData(sortedData);
      } catch (err) {
        console.error("Error fetching analytics:", err);
        setError(err.message);
      } finally {
        setLoading(false); // Hide loading indicator
      }
    };

    if (userId) fetchAnalytics();
  }, [userId]);

  // Calculate overall performance
  const overallPerformance = useMemo(() => {
    if (data.length === 0)
      return { totalQuestions: 0, totalCorrect: 0, totalIncorrect: 0 };

    const totalQuestions = data.reduce(
      (acc, curr) => acc + curr.totalQuestions,
      0
    );
    const totalCorrect = data.reduce(
      (acc, curr) => acc + curr.correctAnswers,
      0
    );
    const totalIncorrect = data.reduce(
      (acc, curr) => acc + curr.incorrectAnswers,
      0
    );

    return { totalQuestions, totalCorrect, totalIncorrect };
  }, [data]);

  const doughnutData = {
    labels: ["Correct", "Incorrect", "Unanswered"],
    datasets: [
      {
        data: [
          overallPerformance.totalCorrect,
          overallPerformance.totalIncorrect,
          overallPerformance.totalQuestions -
            (overallPerformance.totalCorrect +
              overallPerformance.totalIncorrect),
        ],
        backgroundColor: ["#4caf50", "#f44336", "#ff9800"],
        hoverBackgroundColor: ["#66bb6a", "#ef5350", "#ffb74d"],
      },
    ],
  };

  if (loading) return <div className="text-center">Loading...</div>;
  if (error)
    return <div className="text-center text-danger">Error: {error}</div>;

  return (
    <div className="container mt-4">
      <h2 className="text-center mb-4">Test Analytics</h2>

      {/* Overall Performance Chart */}
      <div className="text-center mt-5">
        <h3>Overall Performance</h3>
        <div style={{ maxWidth: "400px", margin: "0 auto" }}>
          <Doughnut
            data={doughnutData}
            options={{
              plugins: { legend: { position: "bottom" } },
            }}
          />
        </div>
      </div>

      {/* Latest Test Records Table */}
      <div
        className="table-responsive mt-4"
        style={{ maxHeight: "400px", overflowY: "auto" }}
      >
        <table className="table table-bordered table-striped">
          <thead className="table-dark">
            <tr>
              <th>Test ID</th>
              <th>Total Questions</th>
              <th>Correct Answers</th>
              <th>Incorrect Answers</th>
              <th>Score (%)</th>
              <th>Start Time</th>
              <th>End Time</th>
            </tr>
          </thead>
          <tbody>
            {data.map((test) => {
              const score =
                test.totalQuestions > 0
                  ? (
                      (test.correctAnswers / test.totalQuestions) *
                      100
                    ).toFixed(2)
                  : "—";
              return (
                <tr key={test.testId}>
                  <td>{test.testId}</td>
                  <td>{test.totalQuestions}</td>
                  <td>{test.correctAnswers}</td>
                  <td>{test.incorrectAnswers}</td>
                  <td>{score}</td>
                  <td>
                    {new Date(test.startTime).toLocaleString("en-US", {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </td>
                  <td>
                    {test.endTime
                      ? new Date(test.endTime).toLocaleString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "N/A"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAnalytics;
