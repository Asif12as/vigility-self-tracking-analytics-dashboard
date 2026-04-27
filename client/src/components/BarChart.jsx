import { useCallback } from "react";
import { ClayCard } from "./ClayCard";
import { useAnalytics } from "../context/AnalyticsContext";
import { useECharts } from "../hooks/useECharts";

const FEATURE_ORDER = ["date_picker", "filter_age", "chart_bar", "filter_gender"];

export function BarChart() {
  const { analytics, selectedFeature, selectFeature } = useAnalytics();

  const ordered = FEATURE_ORDER.map((name) => {
    const row = analytics.barChart.find((d) => d.feature_name === name);
    return { feature_name: name, count: row?.count || 0 };
  });
  const categories = ordered.map((d) => d.feature_name);
  const values = ordered.map((d) => d.count);
  const maxValue = Math.max(0, ...values);
  const xAxisMax = maxValue <= 0 ? 10 : Math.max(10, Math.ceil((maxValue * 1.25) / 10) * 10);

  const option = {
    grid: { left: 25, right: 22, top: 30, bottom: 24, containLabel: true },
    tooltip: { trigger: "axis" },
    xAxis: {
      type: "value",
      max: xAxisMax,
    },
    yAxis: {
      type: "category",
      data: categories,
      axisLabel: { interval: 0, margin: 8, align: "right" },
    },
    series: [
      {
        type: "bar",
        data: values,
        itemStyle: {
          borderRadius: [0, 12, 12, 0],
          color: (params) =>
            categories[params.dataIndex] === selectedFeature ? "#4fd1c5" : "#7c3aed",
        },
        label: { show: true, position: "right" },
      },
    ],
  };

  const handleClick = useCallback(
    (params) => {
      const featureName = params?.name;
      if (!featureName) return;
      selectFeature(featureName);
    },
    [selectFeature],
  );

  const chartRef = useECharts({
    option,
    onClick: handleClick,
  });

  return (
    <ClayCard className="chart-card">
      <div className="chart-header">
        <h2>Total Clicks</h2>
      </div>
      <div ref={chartRef} className="chart-canvas" />
    </ClayCard>
  );
}
