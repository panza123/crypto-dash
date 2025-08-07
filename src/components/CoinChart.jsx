import React, { useEffect, useState, useRef } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
  TimeScale,
  Filler,
  Title,
} from "chart.js";
import 'chartjs-adapter-date-fns';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Legend,
  Tooltip,
  TimeScale,
  Filler,
  Title
);

const API_URL = import.meta.env.VITE_COIN_API_URL;

const CoinChart = ({ coinId }) => {
  const [chartData, setChartData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const chartRef = useRef(null);

  useEffect(() => {
    const fetchChartData = async () => {
      try {
        const res = await fetch(
          `${API_URL}/${coinId}/market_chart?vs_currency=usd&days=30`
        );
        if (!res.ok) throw new Error("Failed to fetch chart data");

        const data = await res.json();

        const prices = data.prices.map(([timestamp, price]) => ({
          x: timestamp,
          y: price,
        }));

        setChartData({
          datasets: [
            {
              label: `${coinId.toUpperCase()} Price (Last 30 Days)`,
              data: prices,
              borderColor: "#3b82f6",
              backgroundColor: (context) => {
                const chart = context.chart;
                const { ctx, chartArea } = chart;
                if (!chartArea) return null;
                const gradient = ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom);
                gradient.addColorStop(0, "rgba(59, 130, 246, 0.4)");
                gradient.addColorStop(1, "rgba(59, 130, 246, 0.05)");
                return gradient;
              },
              tension: 0.3,
              fill: true,
              pointRadius: 3,
              pointHoverRadius: 6,
            },
          ],
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchChartData();
  }, [coinId]);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      title: {
        display: true,
        text: `Price Chart (${coinId.toUpperCase()})`,
        font: {
          size: 18,
          weight: "bold",
        },
        color: "#333",
      },
      tooltip: {
        mode: "index",
        intersect: false,
        backgroundColor: "#111",
        titleColor: "#fff",
        bodyColor: "#fff",
        borderColor: "#3b82f6",
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        type: "time",
        time: {
          unit: "day",
          tooltipFormat: "PP",
        },
        title: {
          display: true,
          text: "Date",
          font: {
            weight: "bold",
          },
        },
        ticks: {
          color: "#666",
        },
        grid: {
          color: "rgba(200, 200, 200, 0.1)",
        },
      },
      y: {
        title: {
          display: true,
          text: "Price (USD)",
          font: {
            weight: "bold",
          },
        },
        ticks: {
          color: "#666",
        },
        grid: {
          color: "rgba(200, 200, 200, 0.1)",
        },
      },
    },
  };

  if (loading) return <p>Loading chart...</p>;
  if (error) return <p className="error">♦ {error}</p>;
  if (!chartData) return <p>No chart data available.</p>;

  return (
    <div
      className="coin-chart"
      style={{
        padding: "1rem",
        background: "#f9f9f9",
        borderRadius: "12px",
        boxShadow: "0 2px 10px rgba(0, 0, 0, 0.05)",
        height: "400px",
      }}
    >
      <Line ref={chartRef} data={chartData} options={options} />
    </div>
  );
};

export default CoinChart;
