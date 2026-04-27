import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { getCookie, setCookie } from "../utils/cookies";

const COOKIE_FILTERS = "dashboard_filters";
const COOKIE_FEATURE = "selected_feature";

const AnalyticsContext = createContext(null);

function safeParseJSON(value) {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

const defaultFilters = {
  startDate: "",
  endDate: "",
  ageGroup: "",
  gender: "",
};

function startOfDayLocal(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfDayLocal(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 0);
}

function addDaysLocal(date, days) {
  const copy = new Date(date);
  copy.setDate(copy.getDate() + days);
  return copy;
}

export function AnalyticsProvider({ children }) {
  const [filters, setFiltersState] = useState(defaultFilters);
  const [selectedFeature, setSelectedFeatureState] = useState("");
  const [analytics, setAnalytics] = useState({ barChart: [], lineChart: [] });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const savedFilters = safeParseJSON(getCookie(COOKIE_FILTERS));
    if (savedFilters) {
      setFiltersState((prev) => ({ ...prev, ...savedFilters }));
    } else {
      const now = new Date();
      const start = startOfDayLocal(addDaysLocal(now, -6));
      const end = endOfDayLocal(now);
      setFiltersState((prev) => ({ ...prev, startDate: start.toISOString(), endDate: end.toISOString() }));
    }
    const savedFeature = getCookie(COOKIE_FEATURE);
    if (savedFeature) setSelectedFeatureState(savedFeature);
  }, []);

  useEffect(() => {
    setCookie(COOKIE_FILTERS, JSON.stringify(filters));
  }, [filters]);

  useEffect(() => {
    if (selectedFeature) setCookie(COOKIE_FEATURE, selectedFeature);
  }, [selectedFeature]);

  const refresh = useCallback(
    async ({ filtersOverride, featureOverride } = {}) => {
      setLoading(true);
      setError("");
      try {
        const activeFilters = filtersOverride || filters;
        const data = await api.getAnalytics({
          ...activeFilters,
          featureName: featureOverride ?? selectedFeature,
        });
        setAnalytics(data);

        if (!selectedFeature && data.barChart?.length) {
          setSelectedFeatureState(data.barChart[0].feature_name);
        }
      } catch (e) {
        if (e.status === 401) {
          setError("Unauthorized");
          setAnalytics({ barChart: [], lineChart: [] });
          return;
        }
        setError(e.message || "Failed to load analytics");
      } finally {
        setLoading(false);
      }
    },
    [filters, selectedFeature],
  );

  const track = useCallback(async (featureName) => {
    try {
      await api.track(featureName);
    } catch {
    }
  }, []);

  const updateFilter = useCallback(
    async (key, value) => {
      const nextFilters = { ...filters, [key]: value };
      setFiltersState(nextFilters);
      if (key === "startDate" || key === "endDate") await track("date_picker");
      if (key === "ageGroup") await track("filter_age");
      if (key === "gender") await track("filter_gender");
      await refresh({ filtersOverride: nextFilters });
    },
    [filters, refresh, track],
  );

  const setDateRange = useCallback(
    async ({ startDate, endDate }) => {
      const nextFilters = { ...filters, startDate: startDate || "", endDate: endDate || "" };
      setFiltersState(nextFilters);
      await track("date_picker");
      await refresh({ filtersOverride: nextFilters });
    },
    [filters, refresh, track],
  );

  const applyDateRangePreset = useCallback(
    async (preset) => {
      const now = new Date();
      let start = null;
      let end = null;

      if (preset === "today") {
        start = startOfDayLocal(now);
        end = endOfDayLocal(now);
      }
      if (preset === "yesterday") {
        const y = addDaysLocal(now, -1);
        start = startOfDayLocal(y);
        end = endOfDayLocal(y);
      }
      if (preset === "last7") {
        start = startOfDayLocal(addDaysLocal(now, -6));
        end = endOfDayLocal(now);
      }
      if (preset === "thisMonth") {
        start = startOfDayLocal(new Date(now.getFullYear(), now.getMonth(), 1));
        end = endOfDayLocal(now);
      }

      const nextFilters = {
        ...filters,
        startDate: start ? start.toISOString() : "",
        endDate: end ? end.toISOString() : "",
      };
      setFiltersState(nextFilters);
      await track("date_picker");
      await refresh({ filtersOverride: nextFilters });
    },
    [filters, refresh, track],
  );

  const selectFeature = useCallback(
    async (featureName) => {
      setSelectedFeatureState(featureName);
      await track("chart_bar");
      await refresh({ featureOverride: featureName });
    },
    [refresh, track],
  );

  const value = useMemo(
    () => ({
      filters,
      selectedFeature,
      analytics,
      loading,
      error,
      updateFilter,
      setDateRange,
      applyDateRangePreset,
      setSelectedFeature: setSelectedFeatureState,
      refresh,
      selectFeature,
      track,
    }),
    [
      filters,
      selectedFeature,
      analytics,
      loading,
      error,
      updateFilter,
      setDateRange,
      applyDateRangePreset,
      refresh,
      selectFeature,
      track,
    ],
  );

  return <AnalyticsContext.Provider value={value}>{children}</AnalyticsContext.Provider>;
}

export function useAnalytics() {
  const ctx = useContext(AnalyticsContext);
  if (!ctx) throw new Error("useAnalytics must be used within AnalyticsProvider");
  return ctx;
}
