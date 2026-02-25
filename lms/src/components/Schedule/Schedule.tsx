import React, { useEffect, useMemo, useRef, useState } from "react";
import styles from "./Schedule.module.scss";
import ScheduleModal from "../ScheduleModal";

const ONE_DAY = 24 * 60 * 60 * 1000;
export const STEP_MINUTES = 5;

const buildSlots = (stepMinutes = STEP_MINUTES) => {
  const total = (24 * 60) / stepMinutes;
  return Array.from({ length: total }, (_, i) => {
    const mins = i * stepMinutes;
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    return `${hh}:${mm}`;
  });
};

const timeToMinutes = (t: any) => {
  if (!t) return null;
  if (typeof t === "number" && Number.isFinite(t)) return t;
  const s = String(t).trim();
  const m = s.match(/^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?$/);
  if (!m) return null;
  const hh = Number(m[1]);
  const mm = Number(m[2] ?? 0);
  if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
  return hh * 60 + mm;
};

const getStartMinutes = (e: any) => {
  const mins = e.startMins ?? e.start_minutes ?? e.startMinute;
  if (Number.isFinite(mins)) return mins;
  const t = e.startTime ?? e.start_time ?? e.start ?? e.schedule?.startTime;
  return timeToMinutes(t) ?? 0;
};

const getEndMinutes = (e: any, startMins: number) => {
  const mins = e.endMins ?? e.end_minutes ?? e.endMinute;
  if (Number.isFinite(mins)) return Math.max(startMins + 1, mins);
  const t = e.endTime ?? e.end_time ?? e.end ?? e.schedule?.endTime;
  const endMins = timeToMinutes(t);
  return endMins != null ? Math.max(startMins + 1, endMins) : startMins + 60;
};

function getThisWeeksMonday() {
  const today = new Date();
  const day = today.getDay();
  const diff = today.getDate() - day + (day === 0 ? -6 : 1);
  return new Date(today.setDate(diff));
}

function fmtYMD(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

type ScheduleProps = {
  events?: any[];
  slots?: string[];
  onAdd?: (ev: any) => Promise<any> | void;
  onEdit?: (ev: any) => Promise<any> | void;
  onDelete?: (ev: any) => Promise<any> | void;
};

export default function Schedule({
  events = [],
  slots = buildSlots(STEP_MINUTES),
  onAdd,
  onEdit,
  onDelete,
}: ScheduleProps) {
  const [monday, setMonday] = useState(getThisWeeksMonday());
  const [modalOpen, setModalOpen] = useState(false);
  const [pendingSlot, setPendingSlot] = useState<any | null>(null);

  const HOUR_HEIGHT = 40;
  const HEADER_HEIGHT = 40;
  const PX_PER_MIN = HOUR_HEIGHT / 60;

  const clamp = (v: number, min: number, max: number) =>
    Math.max(min, Math.min(max, v));

  const addDays = (d: Date, n: number) => new Date(d.getTime() + n * ONE_DAY);
  const stripTime = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

  const gridScrollRef = useRef<HTMLDivElement | null>(null);
  const [nowTick, setNowTick] = useState(Date.now());
  const today = new Date(nowTick);
  const weekStart = stripTime(new Date(monday));
  const todayDateOnly = stripTime(today);
  const todayOffsetDays = Math.round((todayDateOnly.getTime() - weekStart.getTime()) / ONE_DAY);
  const isTodayInThisWeek = todayOffsetDays >= 0 && todayOffsetDays < 5;
  const todayIdx = isTodayInThisWeek ? todayOffsetDays : null;
  const nowMinsOfDay = today.getHours() * 60 + today.getMinutes();

  const slotToMinutes = (slotStr: string) => {
    const [hh, mm = "0"] = String(slotStr).split(":");
    return Number(hh) * 60 + Number(mm);
  };

  const handleAddLocal = ({ dayIdx, slotIdx }: { dayIdx: number; slotIdx: number }) => {
    const dateObj = addDays(monday, dayIdx);
    setPendingSlot({
      dayIdx,
      startIdx: slotIdx,
      endIdx: slotIdx + 1,
      dateStart: fmtYMD(dateObj),
      dateEnd: fmtYMD(dateObj),
      building: "",
      classRoom: "",
      isEditing: false,
    });
    setModalOpen(true);
  };

  const handleModifyLocal = ({ e }: { e: any }) => {
    const startMins = getStartMinutes(e);
    const endMins = getEndMinutes(e, startMins);
    const startIdx = Math.floor(startMins / STEP_MINUTES);
    const endIdx = Math.ceil(endMins / STEP_MINUTES);
    setPendingSlot({
      id: e.id,
      dayIdx: e.dayIdx,
      startIdx,
      endIdx,
      dateStart: e.dateStart,
      dateEnd: e.dateEnd,
      building: e.building,
      classRoom: e.classRoom,
      isEditing: true,
    });
    setModalOpen(true);
  };

  const handleDeleteLocal = ({ e }: { e: any }) => {
    if (!onDelete) return;
    if (window.confirm("Are you sure you want to delete this event?")) {
      onDelete(e);
    }
  };

  useEffect(() => {
    const id = setInterval(() => setNowTick(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const el = gridScrollRef.current;
    if (!el) return;
    const gridStartMins = slotToMinutes(slots[0]);
    const targetMins = isTodayInThisWeek ? nowMinsOfDay : 9 * 60;
    const targetPx = HEADER_HEIGHT + (targetMins - gridStartMins) * PX_PER_MIN;
    const desiredScrollTop = Math.max(0, targetPx - 200);
    el.scrollTo({ top: desiredScrollTop, behavior: "smooth" });
  }, [monday, slots, isTodayInThisWeek, nowTick]);

  const niceDate = (d: Date) =>
    d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

  const year = monday.getFullYear();
  const rangeLabel = `${monday.toLocaleDateString("en-US", { month: "long" })} ${monday.getDate()} – ${niceDate(addDays(monday, 4))} ${year}`;

  const days = useMemo(
    () =>
      [...Array(5)].map((_, i) =>
        addDays(monday, i).toLocaleDateString("en-US", {
          weekday: "short",
          day: "numeric",
          month: "short",
        })
      ),
    [monday]
  );

  const isValidEvent = (event: any) => {
    const stripTime = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const weekStart = stripTime(new Date(monday));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + event.weekday - 1);
    const parseLocalDate = (str: string) => {
      const [y, m, d] = str.split("-").map(Number);
      return new Date(y, m - 1, d);
    };
    const eventStart = parseLocalDate(event.dateStart);
    const eventEnd = parseLocalDate(event.dateEnd);
    if (eventStart > weekEnd) return false;
    if (eventEnd < weekEnd) return false;
    return true;
  };

  return (
    <div className={styles.card}>
      <div className={styles.sectionHeaderRow}>
        <h3>Schedule</h3>
        <div className={styles.weekHeader}>
          <button className={styles.navBtn} onClick={() => setMonday(addDays(monday, -7))}>
            ‹
          </button>
          <span>{rangeLabel}</span>
          <button className={styles.navBtn} onClick={() => setMonday(addDays(monday, 7))}>
            ›
          </button>
        </div>
      </div>

      <div className={styles.scheduleGrid} ref={gridScrollRef}>
        <div className={styles.timeColumn}>
          {slots.map((t) => {
            const show = t.endsWith(":00");
            return (
              <div
                key={t}
                className={styles.timeSlot}
                style={{ height: PX_PER_MIN * STEP_MINUTES }}
              >
                {show ? t : ""}
              </div>
            );
          })}
        </div>

        <div className={styles.daysContainer}>
          {days.map((dayLabel, dIdx) => (
            <div key={dayLabel} className={styles.dayColumn} style={{ position: "relative" }}>
              <div className={styles.dayHeader}>{dayLabel}</div>

              {slots.map((slot, sIdx) => (
                <div
                  key={String(sIdx) + slot}
                  className={styles.cell}
                  style={{ height: PX_PER_MIN * STEP_MINUTES }}
                  onClick={() => {
                    if (onAdd) handleAddLocal({ dayIdx: dIdx, slotIdx: sIdx });
                  }}
                />
              ))}

              {events
                .filter((e) => e.dayIdx === dIdx && isValidEvent(e))
                .map((e) => {
                  const startMins = getStartMinutes(e);
                  const endMins = getEndMinutes(e, startMins);
                  const durationMins = Math.max(1, endMins - startMins);

                  return (
                    <div
                      key={e.id ?? `${e.dayIdx}-${startMins}`}
                      className={styles.event}
                      style={{
                        top: HEADER_HEIGHT + startMins * PX_PER_MIN,
                        height: Math.max(PX_PER_MIN * STEP_MINUTES, durationMins * PX_PER_MIN),
                      }}
                      onClick={(ev) => {
                        ev.stopPropagation();
                        if (onEdit) handleModifyLocal({ e });
                      }}
                    >
                      <span className={styles.eventType}>{e.building}</span>
                      <span className={styles.eventTitle}>{e.classRoom}</span>
                      {onDelete && (
                        <span
                          className={styles.closeBtn}
                          onClick={(ev) => {
                            ev.stopPropagation();
                            handleDeleteLocal({ e });
                          }}
                        >
                          ×
                        </span>
                      )}
                    </div>
                  );
                })}

              {isTodayInThisWeek && dIdx === todayIdx && (() => {
                const gridStartMins = slotToMinutes(slots[0]);
                const gridEndMins = slotToMinutes(slots[slots.length - 1]) + 60;
                const clampedNow = clamp(nowMinsOfDay, gridStartMins, gridEndMins);
                const topPx = HEADER_HEIGHT + (clampedNow - gridStartMins) * PX_PER_MIN;
                return (
                  <div
                    style={{
                      position: "absolute",
                      left: 0,
                      right: 0,
                      top: topPx,
                      height: 2,
                      background: "#ef4444",
                      zIndex: 5,
                      pointerEvents: "none",
                    }}
                  >
                    <div
                      style={{
                        position: "absolute",
                        left: -4,
                        top: -4,
                        width: 10,
                        height: 10,
                        borderRadius: "50%",
                        background: "#ef4444",
                      }}
                    />
                  </div>
                );
              })()}
            </div>
          ))}
        </div>
      </div>

      <ScheduleModal
        onAdd={async (payload: any) => {
          setModalOpen(false);
          setPendingSlot(null);
          if (onAdd) await onAdd(payload);
        }}
        onEdit={async (payload: any) => {
          setModalOpen(false);
          setPendingSlot(null);
          if (onEdit) await onEdit(payload);
        }}
        open={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setPendingSlot(null);
        }}
        initialDayIdx={pendingSlot?.dayIdx ?? 0}
        initialStartIdx={pendingSlot?.startIdx ?? 0}
        initialEndIdx={pendingSlot?.endIdx ?? 1}
        initialDateStart={pendingSlot?.dateStart ?? ""}
        initialDateEnd={pendingSlot?.dateEnd ?? ""}
        initialBuilding={pendingSlot?.building ?? ""}
        initialClassRoom={pendingSlot?.classRoom ?? ""}
        isEditing={pendingSlot?.isEditing ?? false}
        id={pendingSlot?.id ?? null}
        isReadOnly={!onAdd && !onEdit}
      />
    </div>
  );
}