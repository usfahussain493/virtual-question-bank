import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { API_BASE } from "../../config/api";
import { Doughnut, Bar, Bubble } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  BubbleController,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from "chart.js";
import { Calendar3, ChevronDown } from "react-bootstrap-icons";

ChartJS.register(
  ArcElement,
  BarElement,
  BubbleController,
  CategoryScale,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
  Filler
);

const DATE_RANGES = [
  { value: "month", label: "This Month" },
  { value: "week", label: "This Week" },
  { value: "year", label: "This Year" },
];

const SUBJECT_COLORS = [
  { bg: "rgba(167, 139, 250, 0.75)", border: "#8b5cf6" },
  { bg: "rgba(251, 191, 36, 0.75)", border: "#f59e0b" },
  { bg: "rgba(96, 165, 250, 0.75)", border: "#3b82f6" },
  { bg: "rgba(251, 146, 60, 0.75)", border: "#ea580c" },
  { bg: "rgba(52, 211, 153, 0.75)", border: "#10b981" },
  { bg: "rgba(244, 114, 182, 0.75)", border: "#ec4899" },
];

const DOUGHNUT_COLORS = ["#22c55e", "#3b82f6", "#eab308", "#f97316", "#a855f7"];

const formatTrend = (value) => {
  const sign = value >= 0 ? "↑" : "↓";
  const color = value >= 0 ? "exec-trend-up" : "exec-trend-down";
  return { sign, text: `${Math.abs(value)}%`, color };
};

const ExecutiveDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState("month");
  const [subjectFilter, setSubjectFilter] = useState("All");
  const [difficultyFilter, setDifficultyFilter] = useState("All");

  useEffect(() => {
    const fetchStats = async () => {
      setLoading(true);
      try {
        const { data } = await axios.get(
          `${API_BASE}/test/dashboard/stats?range=${dateRange}`
        );
        setStats(data);
      } catch (error) {
        console.error("Failed to load dashboard stats", error);
        setStats(null);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [dateRange]);

  const filteredSubjects = useMemo(() => {
    if (!stats?.subjectStats) return [];
    if (subjectFilter === "All") return stats.subjectStats;
    return stats.subjectStats.filter((item) => item.subject === subjectFilter);
  }, [stats, subjectFilter]);

  const doughnutData = useMemo(() => {
    const types = stats?.questionTypes || [];
    return {
      labels: types.map((t) => t.label),
      datasets: [
        {
          data: types.map((t) => t.value),
          backgroundColor: DOUGHNUT_COLORS,
          borderWidth: 0,
          hoverOffset: 6,
        },
      ],
    };
  }, [stats]);

  const bubbleData = useMemo(() => {
    const groups = filteredSubjects.length
      ? filteredSubjects
      : stats?.subjectStats || [];

    return {
      datasets: groups.map((item, index) => {
        const palette = SUBJECT_COLORS[index % SUBJECT_COLORS.length];
        return {
          label: item.subject,
          data: [
            {
              x: item.testsCount,
              y: item.avgScore,
              r: Math.min(22, Math.max(6, Math.sqrt(item.attempts) * 2.2)),
            },
          ],
          backgroundColor: palette.bg,
          borderColor: palette.border,
          borderWidth: 1.5,
        };
      }),
    };
  }, [filteredSubjects, stats]);

  const barData = useMemo(() => {
    const trend = stats?.monthlyTrend || [];
    return {
      labels: trend.map((row) => row.label),
      datasets: [
        {
          label: "Passed",
          data: trend.map((row) => row.passed),
          backgroundColor: "#facc15",
          stack: "stack1",
        },
        {
          label: "Partial",
          data: trend.map((row) => row.incomplete),
          backgroundColor: "#fb923c",
          stack: "stack1",
        },
        {
          label: "Correct base",
          data: trend.map((row) => Math.max(0, row.passed * 0.15)),
          backgroundColor: "#4ade80",
          stack: "stack1",
        },
        {
          label: "Failed",
          data: trend.map((row) => -row.failed),
          backgroundColor: "#60a5fa",
          stack: "stack1",
        },
      ],
    };
  }, [stats]);

  if (loading) {
    return <div className="exec-dashboard-loading">Loading dashboard…</div>;
  }

  if (!stats) {
    return (
      <div className="exec-dashboard-loading">
        Unable to load dashboard data. Ensure the backend is running.
      </div>
    );
  }

  const testsTrend = formatTrend(stats.kpis.testsCompletedChange);
  const passTrend = formatTrend(stats.kpis.passRateChange);
  const studentsTrend = formatTrend(stats.kpis.activeStudentsChange);

  return (
    <div className="exec-dashboard">
      <header className="exec-dashboard-header">
        <h1 className="exec-dashboard-title">Executive Dashboard</h1>

        <div className="exec-dashboard-filters">
          <label className="exec-filter">
            <span className="exec-filter-label">Auto date range</span>
            <span className="exec-filter-select-wrap">
              <Calendar3 className="exec-filter-icon" />
              <select
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                className="exec-filter-select"
              >
                {DATE_RANGES.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="exec-filter-chevron" />
            </span>
          </label>

          <label className="exec-filter">
            <span className="exec-filter-label">Subjects</span>
            <span className="exec-filter-select-wrap">
              <select
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value)}
                className="exec-filter-select"
              >
                <option value="All">All</option>
                {(stats.filters?.subjects || []).map((subject) => (
                  <option key={subject} value={subject}>
                    {subject}
                  </option>
                ))}
              </select>
              <ChevronDown className="exec-filter-chevron" />
            </span>
          </label>

          <label className="exec-filter">
            <span className="exec-filter-label">Difficulty</span>
            <span className="exec-filter-select-wrap">
              <select
                value={difficultyFilter}
                onChange={(e) => setDifficultyFilter(e.target.value)}
                className="exec-filter-select"
              >
                <option value="All">All</option>
                {(stats.filters?.difficulties || []).map((level) => (
                  <option key={level} value={level}>
                    {level}
                  </option>
                ))}
              </select>
              <ChevronDown className="exec-filter-chevron" />
            </span>
          </label>
        </div>
      </header>

      <div className="exec-kpi-row">
        <article className="exec-kpi-card">
          <span className="exec-kpi-label">Tests Completed</span>
          <strong className="exec-kpi-value">{stats.kpis.testsCompleted}</strong>
          <span className={`exec-kpi-trend ${testsTrend.color}`}>
            {testsTrend.sign} {testsTrend.text}
          </span>
          <span className="exec-kpi-compare">vs previous 30 days</span>
        </article>

        <article className="exec-kpi-card">
          <span className="exec-kpi-label">Pass Rate</span>
          <strong className="exec-kpi-value">{stats.kpis.passRate}%</strong>
          <span className={`exec-kpi-trend ${passTrend.color}`}>
            {passTrend.sign} {passTrend.text}
          </span>
          <span className="exec-kpi-compare">vs previous 30 days</span>
        </article>

        <article className="exec-kpi-card">
          <span className="exec-kpi-label">New Students</span>
          <strong className="exec-kpi-value">{stats.kpis.activeStudents}</strong>
          <span className={`exec-kpi-trend ${studentsTrend.color}`}>
            {studentsTrend.sign} {studentsTrend.text}
          </span>
          <span className="exec-kpi-compare">vs previous 30 days</span>
        </article>

        <article className="exec-kpi-card exec-kpi-card-chart">
          <span className="exec-kpi-label">Question Types</span>
          <div className="exec-doughnut-wrap">
            {stats.questionTypes?.length > 0 ? (
              <Doughnut
                data={doughnutData}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "58%",
                  plugins: {
                    legend: {
                      position: "right",
                      labels: {
                        boxWidth: 10,
                        font: { size: 11 },
                        color: "#64748b",
                      },
                    },
                  },
                }}
              />
            ) : (
              <p className="exec-chart-empty">No question data yet</p>
            )}
          </div>
        </article>
      </div>

      <div className="exec-charts-row">
        <article className="exec-chart-card">
          <h2 className="exec-chart-title">Performance by Subject</h2>
          <div className="exec-chart-body">
            <Bubble
              data={bubbleData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: { boxWidth: 10, font: { size: 11 } },
                  },
                  tooltip: {
                    callbacks: {
                      label: (ctx) => {
                        const point = ctx.raw;
                        return `${ctx.dataset.label}: ${point.y}% avg, ${point.x} attempts`;
                      },
                    },
                  },
                },
                scales: {
                  x: {
                    title: { display: true, text: "Attempts", color: "#94a3b8" },
                    grid: { color: "rgba(148, 163, 184, 0.2)" },
                    ticks: { color: "#64748b" },
                  },
                  y: {
                    title: { display: true, text: "Avg Score %", color: "#94a3b8" },
                    grid: { color: "rgba(148, 163, 184, 0.2)" },
                    ticks: { color: "#64748b" },
                  },
                },
              }}
            />
          </div>
        </article>

        <article className="exec-chart-card">
          <h2 className="exec-chart-title">Test Results Trend</h2>
          <div className="exec-chart-body">
            <Bar
              data={barData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: { boxWidth: 10, font: { size: 11 } },
                  },
                },
                scales: {
                  x: {
                    stacked: true,
                    grid: { display: false },
                    ticks: { color: "#64748b" },
                  },
                  y: {
                    stacked: true,
                    grid: { color: "rgba(148, 163, 184, 0.2)" },
                    ticks: {
                      color: "#64748b",
                      callback: (value) =>
                        value >= 1000 || value <= -1000
                          ? `${value / 1000}K`
                          : value,
                    },
                  },
                },
              }}
            />
          </div>
        </article>
      </div>
    </div>
  );
};

export default ExecutiveDashboard;
