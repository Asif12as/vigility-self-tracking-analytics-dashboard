import { ClayCard } from "./ClayCard";
import { useAnalytics } from "../context/AnalyticsContext";
import { useECharts } from "../hooks/useECharts";

export function LineChart() {
  const { analytics, selectedFeature } = useAnalytics();

  const dates = analytics.lineChart.map((d) => d.date);
  const values = analytics.lineChart.map((d) => d.count);

  const option = {
    grid: { left: 48, right: 24, top: 30, bottom: 48, containLabel: true },
    tooltip: { trigger: "axis" },
    xAxis: { type: "category", data: dates, axisLabel: { rotate: 45, interval: 2 } },
    yAxis: { type: "value", max: 25 },
    series: [
      {
        type: "line",
        data: values,
        smooth: true,
        symbol: "circle",
        symbolSize: 8,
        lineStyle: { width: 4, color: "#4fd1c5" },
        itemStyle: { color: "#4fd1c5" },
        areaStyle: { color: "rgba(79, 209, 197, 0.18)" },
      },
    ],
  };

  const chartRef = useECharts({ option });

  return (
    <ClayCard className="chart-card">
      <div className="chart-header">
        <h2>Clicks Daily</h2>
        <div className="chart-subtitle">
          {selectedFeature ? `Daily clicks for ${selectedFeature}` : ""}
        </div>
      </div>
      <div ref={chartRef} className="chart-canvas" />
    </ClayCard>
  );
}
