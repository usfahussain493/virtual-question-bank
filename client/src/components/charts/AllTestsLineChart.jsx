import React, { useEffect, useState } from "react";
import { Line } from "react-chartjs-2";
import axios from "axios";
import { API_BASE } from "../../config/api";
import { GraphUp } from "react-bootstrap-icons";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { HOME_CHART, homeChartOptions } from "./chartTheme";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const AllTestsLineChart = ({ userId }) => {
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
              borderColor: HOME_CHART.teal,
              backgroundColor: HOME_CHART.tealSoft,
              fill: true,
              tension: 0.35,
              pointRadius: 4,
              pointBackgroundColor: HOME_CHART.teal,
              pointBorderColor: "#fff",
              pointBorderWidth: 2,
              borderWidth: 2,
            },
            {
              label: "Incorrect",
              data: results.map((r) => r.incorrectAnswers),
              borderColor: HOME_CHART.coral,
              backgroundColor: HOME_CHART.coralSoft,
              fill: true,
              tension: 0.35,
              pointRadius: 4,
              pointBackgroundColor: HOME_CHART.coral,
              pointBorderColor: "#fff",
              pointBorderWidth: 2,
              borderWidth: 2,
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
        <GraphUp />
        <p>No score data yet</p>
      </div>
    );
  }

  return (
    <div className="home-chart__wrap">
      <Line data={chartData} options={homeChartOptions} />
    </div>
  );
};

export default AllTestsLineChart;
