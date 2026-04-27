import { useEffect, useMemo, useRef, useState } from "react";
import { ClayCard } from "./ClayCard";
import { useAnalytics } from "../context/AnalyticsContext";

function formatDisplay(value) {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = String(d.getFullYear());
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

function startOfDayLocal(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

function endOfDayLocal(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 23, 59, 59, 0);
}

function startOfMonthLocal(date) {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

function addMonthsLocal(date, months) {
  return new Date(date.getFullYear(), date.getMonth() + months, 1, 0, 0, 0, 0);
}

function sameDayLocal(a, b) {
  if (!a || !b) return false;
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatRangeDisplay(dateA, timeA, dateB, timeB) {
  if (!dateA || !dateB) return "";
  const yyyyA = String(dateA.getFullYear());
  const mmA = pad2(dateA.getMonth() + 1);
  const ddA = pad2(dateA.getDate());
  const yyyyB = String(dateB.getFullYear());
  const mmB = pad2(dateB.getMonth() + 1);
  const ddB = pad2(dateB.getDate());
  const hhA = pad2(timeA.hour24);
  const minA = pad2(timeA.minute);
  const ssA = pad2(timeA.second);
  const hhB = pad2(timeB.hour24);
  const minB = pad2(timeB.minute);
  const ssB = pad2(timeB.second);
  return `${yyyyA}-${mmA}-${ddA} ${hhA}:${minA}:${ssA} - ${yyyyB}-${mmB}-${ddB} ${hhB}:${minB}:${ssB}`;
}

function clampMinute(v) {
  const n = Number(v);
  if (Number.isNaN(n)) return 0;
  return Math.min(59, Math.max(0, n));
}

function toHour24(hour12, ampm) {
  const h = Number(hour12);
  if (Number.isNaN(h) || h < 1 || h > 12) return 0;
  if (ampm === "AM") return h === 12 ? 0 : h;
  return h === 12 ? 12 : h + 12;
}

function fromHour24(h24) {
  const h = Number(h24);
  if (Number.isNaN(h)) return { hour12: 12, ampm: "AM" };
  const ampm = h >= 12 ? "PM" : "AM";
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return { hour12, ampm };
}

function monthLabel(date) {
  return date.toLocaleString("en-US", { month: "short", year: "numeric" });
}

function matchesLocalDateTime(date, { y, m, d, hh, mm, ss }) {
  return (
    date.getFullYear() === y &&
    date.getMonth() === m &&
    date.getDate() === d &&
    date.getHours() === hh &&
    date.getMinutes() === mm &&
    date.getSeconds() === ss
  );
}

function detectPreset(start, end) {
  if (!start || !end) return "custom";

  const now = new Date();
  const todayStart = startOfDayLocal(now);
  const todayEnd = endOfDayLocal(now);
  const yesterdayStart = startOfDayLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const yesterdayEnd = endOfDayLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const last7Start = startOfDayLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 6));
  const monthStart = startOfDayLocal(new Date(now.getFullYear(), now.getMonth(), 1));

  const startMatchesToday = matchesLocalDateTime(start, {
    y: todayStart.getFullYear(),
    m: todayStart.getMonth(),
    d: todayStart.getDate(),
    hh: 0,
    mm: 0,
    ss: 0,
  });
  const endMatchesToday = matchesLocalDateTime(end, {
    y: todayEnd.getFullYear(),
    m: todayEnd.getMonth(),
    d: todayEnd.getDate(),
    hh: 23,
    mm: 59,
    ss: 59,
  });
  if (startMatchesToday && endMatchesToday) return "today";

  const startMatchesYesterday = matchesLocalDateTime(start, {
    y: yesterdayStart.getFullYear(),
    m: yesterdayStart.getMonth(),
    d: yesterdayStart.getDate(),
    hh: 0,
    mm: 0,
    ss: 0,
  });
  const endMatchesYesterday = matchesLocalDateTime(end, {
    y: yesterdayEnd.getFullYear(),
    m: yesterdayEnd.getMonth(),
    d: yesterdayEnd.getDate(),
    hh: 23,
    mm: 59,
    ss: 59,
  });
  if (startMatchesYesterday && endMatchesYesterday) return "yesterday";

  const startMatchesLast7 = matchesLocalDateTime(start, {
    y: last7Start.getFullYear(),
    m: last7Start.getMonth(),
    d: last7Start.getDate(),
    hh: 0,
    mm: 0,
    ss: 0,
  });
  if (startMatchesLast7 && endMatchesToday) return "last7";

  const startMatchesMonth = matchesLocalDateTime(start, {
    y: monthStart.getFullYear(),
    m: monthStart.getMonth(),
    d: monthStart.getDate(),
    hh: 0,
    mm: 0,
    ss: 0,
  });
  if (startMatchesMonth && endMatchesToday) return "thisMonth";

  return "custom";
}

function getMonthGrid(monthStart) {
  const start = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1, 0, 0, 0, 0);
  const end = new Date(monthStart.getFullYear(), monthStart.getMonth() + 1, 0, 0, 0, 0, 0);
  const startWeekday = start.getDay();
  const totalDays = end.getDate();
  const weeks = [];
  let dayCursor = 1 - startWeekday;
  for (let w = 0; w < 6; w += 1) {
    const week = [];
    for (let i = 0; i < 7; i += 1) {
      const d = new Date(monthStart.getFullYear(), monthStart.getMonth(), dayCursor, 0, 0, 0, 0);
      const inMonth = d.getMonth() === monthStart.getMonth();
      week.push({ date: d, inMonth });
      dayCursor += 1;
    }
    weeks.push(week);
    if (dayCursor > totalDays && weeks.length >= 5) break;
  }
  return weeks.flat();
}

function pickPopoverDirection(element, preferred = "down") {
  if (!element || typeof window === "undefined") return preferred;

  const rect = element.getBoundingClientRect();
  const spaceBelow = window.innerHeight - rect.bottom;
  const spaceAbove = rect.top;
  const needed = 320;

  if (preferred === "down") {
    if (spaceBelow >= needed) return "down";
    if (spaceAbove >= needed) return "up";
  } else {
    if (spaceAbove >= needed) return "up";
    if (spaceBelow >= needed) return "down";
  }

  return spaceBelow >= spaceAbove ? "down" : "up";
}

export function Filters() {
  const { filters, updateFilter, setDateRange, applyDateRangePreset, loading, refresh, track } =
    useAnalytics();
  const [rangeOpen, setRangeOpen] = useState(false);
  const [rangeDirection, setRangeDirection] = useState("down");
  const [ageOpen, setAgeOpen] = useState(false);
  const [ageDirection, setAgeDirection] = useState("down");
  const [genderOpen, setGenderOpen] = useState(false);
  const [genderDirection, setGenderDirection] = useState("down");
  const [activePreset, setActivePreset] = useState("custom");
  const [baseMonth, setBaseMonth] = useState(() => startOfMonthLocal(new Date()));
  const [draftStartDate, setDraftStartDate] = useState(null);
  const [draftEndDate, setDraftEndDate] = useState(null);
  const [isPickingEnd, setIsPickingEnd] = useState(false);
  const [startHour, setStartHour] = useState(12);
  const [startMinute, setStartMinute] = useState(0);
  const [startAmPm, setStartAmPm] = useState("AM");
  const [endHour, setEndHour] = useState(11);
  const [endMinute, setEndMinute] = useState(59);
  const [endAmPm, setEndAmPm] = useState("PM");
  const rootRef = useRef(null);
  const rangeButtonRef = useRef(null);
  const ageButtonRef = useRef(null);
  const genderButtonRef = useRef(null);

  const displayValue = useMemo(() => {
    if (!filters.startDate || !filters.endDate) return "Select date range";
    const a = formatDisplay(filters.startDate);
    const b = formatDisplay(filters.endDate);
    if (!a || !b) return "Select date range";
    return `${a} - ${b}`;
  }, [filters.endDate, filters.startDate]);

  const startTime = useMemo(() => {
    return { hour24: toHour24(startHour, startAmPm), minute: clampMinute(startMinute), second: 0 };
  }, [startAmPm, startHour, startMinute]);

  const endTime = useMemo(() => {
    return { hour24: toHour24(endHour, endAmPm), minute: clampMinute(endMinute), second: 59 };
  }, [endAmPm, endHour, endMinute]);

  const headerRange = useMemo(() => {
    if (!draftStartDate || !draftEndDate) return "";
    return formatRangeDisplay(draftStartDate, startTime, draftEndDate, endTime);
  }, [draftEndDate, draftStartDate, endTime, startTime]);

  const applyDraft = async () => {
    if (!draftStartDate || !draftEndDate) {
      setRangeOpen(false);
      return;
    }

    const start = new Date(
      draftStartDate.getFullYear(),
      draftStartDate.getMonth(),
      draftStartDate.getDate(),
      startTime.hour24,
      startTime.minute,
      startTime.second,
      0,
    );
    const end = new Date(
      draftEndDate.getFullYear(),
      draftEndDate.getMonth(),
      draftEndDate.getDate(),
      endTime.hour24,
      endTime.minute,
      endTime.second,
      0,
    );

    const startIso = start.toISOString();
    const endIso = (end >= start ? end : start).toISOString();
    await setDateRange({ startDate: startIso, endDate: endIso });
    setRangeOpen(false);
  };

  const cancelDraft = () => {
    setRangeOpen(false);
  };

  const applyPreset = async (preset) => {
    setActivePreset(preset);
    await applyDateRangePreset(preset);
    setRangeOpen(false);
  };

  const onDayClick = (date) => {
    setActivePreset("custom");
    const clicked = startOfDayLocal(date);
    if (!draftStartDate || !isPickingEnd) {
      setDraftStartDate(clicked);
      setDraftEndDate(clicked);
      setIsPickingEnd(true);
      setBaseMonth(startOfMonthLocal(clicked));
      return;
    }

    const start = draftStartDate;
    const end = clicked;
    if (end < start) {
      setDraftStartDate(end);
      setDraftEndDate(start);
    } else {
      setDraftStartDate(start);
      setDraftEndDate(end);
    }
    setIsPickingEnd(false);
  };

  const monthA = baseMonth;
  const monthB = useMemo(() => addMonthsLocal(baseMonth, 1), [baseMonth]);
  const daysA = useMemo(() => getMonthGrid(monthA), [monthA]);
  const daysB = useMemo(() => getMonthGrid(monthB), [monthB]);

  useEffect(() => {
    if (!rangeOpen && !ageOpen && !genderOpen) return;

    const onPointerDown = (e) => {
      const el = rootRef.current;
      if (el && el.contains(e.target)) return;
      setRangeOpen(false);
      setAgeOpen(false);
      setGenderOpen(false);
    };

    const onKeyDown = (e) => {
      if (e.key !== "Escape") return;
      setRangeOpen(false);
      setAgeOpen(false);
      setGenderOpen(false);
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [ageOpen, genderOpen, rangeOpen]);

  return (
    <ClayCard className="filters-card bottom-filter-bar">
      <div ref={rootRef} className="filters-row">
        <div className="range-picker">
          <button
            ref={rangeButtonRef}
            type="button"
            className="range-input"
            disabled={loading}
            onClick={() => {
              const nextOpen = !rangeOpen;
              setRangeOpen(nextOpen);
              setAgeOpen(false);
              setGenderOpen(false);
              if (nextOpen) {
                setRangeDirection(pickPopoverDirection(rangeButtonRef.current, "down"));
                setIsPickingEnd(false);
                const start = filters.startDate ? new Date(filters.startDate) : null;
                const end = filters.endDate ? new Date(filters.endDate) : null;
                if (start && end && !Number.isNaN(start.getTime()) && !Number.isNaN(end.getTime())) {
                  setActivePreset(detectPreset(start, end));
                } else {
                  setActivePreset("custom");
                }
                if (start && !Number.isNaN(start.getTime())) {
                  const s = startOfDayLocal(start);
                  setDraftStartDate(s);
                  const { hour12, ampm } = fromHour24(start.getHours());
                  setStartHour(hour12);
                  setStartMinute(start.getMinutes());
                  setStartAmPm(ampm);
                  setBaseMonth(startOfMonthLocal(start));
                }
                if (end && !Number.isNaN(end.getTime())) {
                  const e = startOfDayLocal(end);
                  setDraftEndDate(e);
                  const { hour12, ampm } = fromHour24(end.getHours());
                  setEndHour(hour12);
                  setEndMinute(end.getMinutes());
                  setEndAmPm(ampm);
                }
              }
            }}
          >
            {displayValue}
          </button>
          {rangeOpen ? (
            <div className={`popover drp ${rangeDirection === "up" ? "up" : ""}`}>
              <div className="drp-header">{headerRange}</div>
              <div className="drp-body">
                <div className="drp-sidebar">
                  <button
                    type="button"
                    className={`drp-preset ${activePreset === "today" ? "active" : ""}`}
                    disabled={loading}
                    onClick={() => applyPreset("today")}
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    className={`drp-preset ${activePreset === "yesterday" ? "active" : ""}`}
                    disabled={loading}
                    onClick={() => applyPreset("yesterday")}
                  >
                    Yesterday
                  </button>
                  <button
                    type="button"
                    className={`drp-preset ${activePreset === "last7" ? "active" : ""}`}
                    disabled={loading}
                    onClick={() => applyPreset("last7")}
                  >
                    Last 7 Days
                  </button>
                  <button
                    type="button"
                    className={`drp-preset ${activePreset === "thisMonth" ? "active" : ""}`}
                    disabled={loading}
                    onClick={() => applyPreset("thisMonth")}
                  >
                    This Month
                  </button>
                  <button
                    type="button"
                    className={`drp-preset ${activePreset === "custom" ? "active" : ""}`}
                    onClick={() => setActivePreset("custom")}
                  >
                    Custom Range
                  </button>
                </div>
                <div className="drp-main">
                  <div className="drp-calendars">
                    <div>
                      <div className="drp-month-header">
                        <button
                          type="button"
                          className="drp-nav"
                          onClick={() => setBaseMonth((m) => addMonthsLocal(m, -1))}
                        >
                          {"<"}
                        </button>
                        <div>{monthLabel(monthA)}</div>
                        <div style={{ width: 34 }} />
                      </div>
                      <div className="drp-weekdays">
                        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                          <div key={`a-${d}`}>{d}</div>
                        ))}
                      </div>
                      <div className="drp-days">
                        {daysA.map(({ date, inMonth }) => {
                          const isStart = draftStartDate && sameDayLocal(date, draftStartDate);
                          const isEnd = draftEndDate && sameDayLocal(date, draftEndDate);
                          const inRange =
                            draftStartDate &&
                            draftEndDate &&
                            startOfDayLocal(date) >= startOfDayLocal(draftStartDate) &&
                            startOfDayLocal(date) <= startOfDayLocal(draftEndDate);
                          const cls = [
                            "drp-day",
                            inMonth ? "" : "out",
                            inRange ? "in-range" : "",
                            isStart ? "start" : "",
                            isEnd ? "end" : "",
                          ]
                            .filter(Boolean)
                            .join(" ");
                          return (
                            <button
                              key={`a-${date.toISOString()}`}
                              type="button"
                              className={cls}
                              onClick={() => onDayClick(date)}
                            >
                              {date.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="drp-month-header">
                        <div style={{ width: 34 }} />
                        <div>{monthLabel(monthB)}</div>
                        <button
                          type="button"
                          className="drp-nav"
                          onClick={() => setBaseMonth((m) => addMonthsLocal(m, 1))}
                        >
                          {">"}
                        </button>
                      </div>
                      <div className="drp-weekdays">
                        {["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"].map((d) => (
                          <div key={`b-${d}`}>{d}</div>
                        ))}
                      </div>
                      <div className="drp-days">
                        {daysB.map(({ date, inMonth }) => {
                          const isStart = draftStartDate && sameDayLocal(date, draftStartDate);
                          const isEnd = draftEndDate && sameDayLocal(date, draftEndDate);
                          const inRange =
                            draftStartDate &&
                            draftEndDate &&
                            startOfDayLocal(date) >= startOfDayLocal(draftStartDate) &&
                            startOfDayLocal(date) <= startOfDayLocal(draftEndDate);
                          const cls = [
                            "drp-day",
                            inMonth ? "" : "out",
                            inRange ? "in-range" : "",
                            isStart ? "start" : "",
                            isEnd ? "end" : "",
                          ]
                            .filter(Boolean)
                            .join(" ");
                          return (
                            <button
                              key={`b-${date.toISOString()}`}
                              type="button"
                              className={cls}
                              onClick={() => onDayClick(date)}
                            >
                              {date.getDate()}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="drp-time-row">
                    <div className="drp-time-group">
                      <div className="drp-time-title">Start time</div>
                      <div className="drp-time-controls">
                        <select
                          className="drp-select"
                          value={startHour}
                          onChange={(e) => setStartHour(Number(e.target.value))}
                        >
                          {Array.from({ length: 12 }).map((_, i) => {
                            const h = i + 1;
                            return (
                              <option key={`sh-${h}`} value={h}>
                                {pad2(h)}
                              </option>
                            );
                          })}
                        </select>
                        <select
                          className="drp-select"
                          value={startMinute}
                          onChange={(e) => setStartMinute(Number(e.target.value))}
                        >
                          {Array.from({ length: 60 }).map((_, i) => (
                            <option key={`sm-${i}`} value={i}>
                              {pad2(i)}
                            </option>
                          ))}
                        </select>
                        <select
                          className="drp-select"
                          value={startAmPm}
                          onChange={(e) => setStartAmPm(e.target.value)}
                        >
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                      </div>
                    </div>
                    <div className="drp-time-group">
                      <div className="drp-time-title">End time</div>
                      <div className="drp-time-controls">
                        <select
                          className="drp-select"
                          value={endHour}
                          onChange={(e) => setEndHour(Number(e.target.value))}
                        >
                          {Array.from({ length: 12 }).map((_, i) => {
                            const h = i + 1;
                            return (
                              <option key={`eh-${h}`} value={h}>
                                {pad2(h)}
                              </option>
                            );
                          })}
                        </select>
                        <select
                          className="drp-select"
                          value={endMinute}
                          onChange={(e) => setEndMinute(Number(e.target.value))}
                        >
                          {Array.from({ length: 60 }).map((_, i) => (
                            <option key={`em-${i}`} value={i}>
                              {pad2(i)}
                            </option>
                          ))}
                        </select>
                        <select
                          className="drp-select"
                          value={endAmPm}
                          onChange={(e) => setEndAmPm(e.target.value)}
                        >
                          <option value="AM">AM</option>
                          <option value="PM">PM</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <div className="drp-actions">
                    <button type="button" className="drp-action" onClick={cancelDraft}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="drp-action primary"
                      disabled={loading}
                      onClick={applyDraft}
                    >
                      Apply
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="filter-buttons">
          <div className="filter-menu">
            <button
              ref={ageButtonRef}
              type="button"
              className={`pill-button ${filters.ageGroup ? "active" : ""}`}
              disabled={loading}
              onClick={() => {
                track("filter_age");
                refresh();
                const nextOpen = !ageOpen;
                setAgeOpen(nextOpen);
                setGenderOpen(false);
                setRangeOpen(false);
                if (nextOpen) setAgeDirection(pickPopoverDirection(ageButtonRef.current, "down"));
              }}
            >
              Age
            </button>
            {ageOpen ? (
              <div className={`popover menu-popover ${ageDirection === "up" ? "up" : ""}`}>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("ageGroup", ""); setAgeOpen(false); }}>
                  All
                </button>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("ageGroup", "<18"); setAgeOpen(false); }}>
                  &lt;18
                </button>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("ageGroup", "18-40"); setAgeOpen(false); }}>
                  18-40
                </button>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("ageGroup", ">40"); setAgeOpen(false); }}>
                  &gt;40
                </button>
              </div>
            ) : null}
          </div>

          <div className="filter-menu">
            <button
              ref={genderButtonRef}
              type="button"
              className={`pill-button ${filters.gender ? "active" : ""}`}
              disabled={loading}
              onClick={() => {
                track("filter_gender");
                refresh();
                const nextOpen = !genderOpen;
                setGenderOpen(nextOpen);
                setAgeOpen(false);
                setRangeOpen(false);
                if (nextOpen)
                  setGenderDirection(pickPopoverDirection(genderButtonRef.current, "down"));
              }}
            >
              Gender
            </button>
            {genderOpen ? (
              <div className={`popover menu-popover ${genderDirection === "up" ? "up" : ""}`}>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("gender", ""); setGenderOpen(false); }}>
                  All
                </button>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("gender", "Male"); setGenderOpen(false); }}>
                  Male
                </button>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("gender", "Female"); setGenderOpen(false); }}>
                  Female
                </button>
                <button type="button" className="menu-item" onClick={async () => { await updateFilter("gender", "Other"); setGenderOpen(false); }}>
                  Other
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </ClayCard>
  );
}
