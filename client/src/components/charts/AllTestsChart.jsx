import React, { useEffect, useState } from "react";
import { Bar } from "react-chartjs-2";
import axios from "axios";
import { API_BASE } from "../../config/api";
import { BarChartLine } from "react-bootstrap-icons";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { HOME_CHART, homeChartOptions } from "./chartTheme";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend
);

const AllTestsChart = ({ userId }) => {
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [empty, setEmpty] = useState(false);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      setEmpty(true);
      return;
    }

    axios
      .get(`${API_BASE}/test/${userId}/alltests`)
      .then((res) => {
        const results = res.data || [];
        if (!results.length) {
          setEmpty(true);
          return;
        }
        setChartData({
          labels: results.map((r) =>
            new Date(r.startTime).toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })
          ),
          datasets: [
            {
              label: "Correct",
              data: results.map((r) => r.correctAnswers),
              backgroundColor: HOME_CHART.teal,
              borderRadius: 6,
              barPercentage: 0.55,
              categoryPercentage: 0.7,
            },
            {
              label: "Incorrect",
              data: results.map((r) => r.incorrectAnswers),
              backgroundColor: HOME_CHART.coral,
              borderRadius: 6,
              barPercentage: 0.55,
              categoryPercentage: 0.7,
            },
          ],
        });
      })
      .catch(() => setEmpty(true))
      .finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <div className="home-chart__empty">Loading chart…</div>;

  if (empty) {
    return (
      <div className="home-chart__empty">
        <BarChartLine />
        <p>No exam data yet</p>
      </div>
    );
  }

  return (
    <div className="home-chart__wrap">
      <Bar data={chartData} options={homeChartOptions} />
    </div>
  );
};

export default AllTestsChart;
