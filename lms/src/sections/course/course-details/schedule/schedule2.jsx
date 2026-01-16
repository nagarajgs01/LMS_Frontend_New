import React, { useState, useMemo, useEffect, useRef } from "react";
import styles from "./schedule.module.scss";
import ScheduleModal from "./scheduleModule";

const ONE_DAY = 24 * 60 * 60 * 1000;
const STEP_MINUTES = 5;

const buildSlots = (stepMinutes = STEP_MINUTES) => {
    const total = (24 * 60) / stepMinutes;
    return Array.from({ length: total }, (_, i) => {
        const mins = i * stepMinutes;
        const hh = String(Math.floor(mins / 60)).padStart(2, "0");
        const mm = String(mins % 60).padStart(2, "0");
        return `${hh}:${mm}`;
    });
};

const timeToMinutes = (t) => {
    if (!t) return null;
    if (typeof t === "number" && Number.isFinite(t)) return t; // if already minutes

    const s = String(t).trim();
    // supports "13:00", "13:00:00", "10:32"
    const m = s.match(/^(\d{1,2})(?::(\d{2}))?(?::(\d{2}))?$/);
    if (!m) return null;

    const hh = Number(m[1]);
    const mm = Number(m[2] ?? 0);
    if (hh < 0 || hh > 23 || mm < 0 || mm > 59) return null;
    return hh * 60 + mm;
};

const getStartMinutes = (e) => {
    const mins = e.startMins ?? e.start_minutes ?? e.startMinute;
    if (Number.isFinite(mins)) return mins;

    const t = e.startTime ?? e.start_time ?? e.start ?? e.schedule?.startTime;
    return timeToMinutes(t) ?? 0;
};

const getEndMinutes = (e, startMins) => {
    const mins = e.endMins ?? e.end_minutes ?? e.endMinute;
    if (Number.isFinite(mins)) return Math.max(startMins + 1, mins);

    const t = e.endTime ?? e.end_time ?? e.end ?? e.schedule?.endTime;
    const endMins = timeToMinutes(t);
    return endMins != null ? Math.max(startMins + 1, endMins) : startMins + 60;
};

function getThisWeeksMonday() {
    const today = new Date();
    const day = today.getDay(); // Sunday = 0, Monday = 1, ..., Saturday = 6
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    // if today is Sunday (0), go back 6 days; otherwise go back to Monday
    return new Date(today.setDate(diff));
}

function fmtUS(d) {
    // -> "02/17/2025"
    return d.toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
    });
}

const timeToIdx = (t) => {
    if (t == null) return null;

    // allow numbers directly (0..23)
    if (typeof t === "number" && Number.isFinite(t)) return t;

    const s = String(t).trim();

    // handles "16:00", "16:00:00"
    const match = s.match(/^(\d{1,2})(?::\d{2})?(?::\d{2})?$/);
    if (match) {
        const hh = Number(match[1]);
        return hh >= 0 && hh <= 23 ? hh : null;
    }

    return null; // unknown format
};

const getStartIdx = (e) => {
    const t = e.startTime ?? e.start_time ?? e.start ?? e.schedule?.startTime;
    const idx = timeToIdx(t);
    return idx != null ? idx : 0;
};

const getEndIdx = (e, startIdx) => {
    const t = e.endTime ?? e.end_time ?? e.end ?? e.schedule?.endTime;
    const idx = timeToIdx(t);
    return idx != null ? Math.max(startIdx + 1, idx) : startIdx + 1;
};



function fmtYMD(d) {
    // Local YYYY-MM-DD for <input type="date"> (avoid UTC shift)
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}


export default function Schedule({
    events = [],
    slots = buildSlots(STEP_MINUTES),
    onAdd,
    onEdit,
    onDelete,
}) {


    console.log("Schedule events sample:", events?.[0]);


    const [monday, setMonday] = useState(getThisWeeksMonday());
    const [modalOpen, setModalOpen] = useState(false);
    const [pendingSlot, setPendingSlot] = useState(null); // { dayIdx, slotIdx } | null


    const HOUR_HEIGHT = 40;
    const HEADER_HEIGHT = 40;
    const PX_PER_MIN = HOUR_HEIGHT / 60;

    const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

    const addDays = (d, n) => new Date(d.getTime() + n * ONE_DAY);

    const stripTime = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

    const gridScrollRef = useRef(null);

    const [nowTick, setNowTick] = useState(Date.now());

    const today = new Date(nowTick);
    const weekStart = stripTime(new Date(monday));  // monday (00:00)
    const todayDateOnly = stripTime(today);

    const todayOffsetDays = Math.round((todayDateOnly - weekStart) / ONE_DAY);
    const isTodayInThisWeek = todayOffsetDays >= 0 && todayOffsetDays < 5;
    const todayIdx = isTodayInThisWeek ? todayOffsetDays : null;

    const nowMinsOfDay = today.getHours() * 60 + today.getMinutes();


    const slotToMinutes = (slotStr) => {
        const [hh, mm = "0"] = String(slotStr).split(":");
        return Number(hh) * 60 + Number(mm);
    };


    const handleAdd = ({ dayIdx, slotIdx }) => {
        // let external handler run if provided
        const dateObj = addDays(monday, dayIdx);
        setPendingSlot({
            dayIdx,
            startIdx: slotIdx,
            endIdx: slotIdx + 1,
            dateStart: fmtYMD(dateObj),
            dateEnd: fmtYMD(dateObj),
            building: "",
            classRoom: "",
            isEditing: false
        });
        setModalOpen(true);
    };
    const handleModify = ({ e }) => {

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
            isEditing: true
        });
        setModalOpen(true);
    };
    const handleDelete = ({ e }) => {
        if (window.confirm("Are you sure you want to delete this event?")) {
            onDelete(e);
        }
    };

    const niceDate = (d) =>
        d.toLocaleDateString("en-US", { month: "short", day: "numeric" });

    const year = monday.getFullYear();
    const rangeLabel = `${monday.toLocaleDateString("en-US", {
        month: "long",
    })} ${monday.getDate()} – ${niceDate(addDays(monday, 4))} ${year}`;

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

    const isValidEvent = (event) => {
        const stripTime = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());

        const weekStart = stripTime(new Date(monday));
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + event.weekday - 1);

        const parseLocalDate = (str) => {
            const [y, m, d] = str.split("-").map(Number);
            return new Date(y, m - 1, d); // local midnight
        };

        const eventStart = parseLocalDate(event.dateStart);
        const eventEnd = parseLocalDate(event.dateEnd);

        if (eventStart > weekEnd) return false;   // event begins after this week
        if (eventEnd < weekEnd) return false;   // event ended before this week

        return true; // valid overlap
    };


    useEffect(() => {
        const id = setInterval(() => setNowTick(Date.now()), 30_000);
        return () => clearInterval(id);
    }, []);

    useEffect(() => {
        const el = gridScrollRef.current;
        if (!el) return;

        const gridStartMins = slotToMinutes(slots[0]);         // usually 0 now (00:00)
        const targetMins = isTodayInThisWeek ? nowMinsOfDay : 9 * 60; // if not this week, scroll to 09:00
        const targetPx = HEADER_HEIGHT + (targetMins - gridStartMins) * PX_PER_MIN;

        // center-ish view: show some time above current line
        const desiredScrollTop = Math.max(0, targetPx - 200);

        el.scrollTo({ top: desiredScrollTop, behavior: "smooth" });
    }, [monday, slots, isTodayInThisWeek, nowTick]);



    return (
        <div className={styles.card}>
            {/* top bar */}
            <div className={styles.sectionHeaderRow}>
                <h3>Schedule</h3>
                <div className={styles.weekHeader}>
                    <button className={styles.navBtn} onClick={() => setMonday(addDays(monday, -7))}>
                        <img src="/icons/add-content/arrow-left.png" alt="prev week" />
                    </button>
                    <span>{rangeLabel}</span>
                    <button className={styles.navBtn} onClick={() => setMonday(addDays(monday, 7))}>
                        <img src="/icons/add-content/arrow-right.png" alt="next week" />
                    </button>
                </div>
            </div>

            {/* Grid */}
            <div className={styles.scheduleGrid} ref={gridScrollRef}>
                {/* times */}
                <div className={styles.timeColumn}>
                    {slots.map((t) => {
                        const show = t.endsWith(":00"); // show only full hours
                        return (
                            <div
                                key={t}
                                className={styles.timeSlot}
                                style={{ height: PX_PER_MIN * STEP_MINUTES }}
                                onClick={() => handleAdd({ dayIdx: dIdx, slotIdx: sIdx })}
                            >

                                {show ? t : ""}
                            </div>
                        );
                    })}

                </div>

                {/* day columns */}
                <div className={styles.daysContainer}>
                    {days.map((dayLabel, dIdx) => (
                        <div key={dayLabel} className={styles.dayColumn} style={{ position: "relative" }}>
                            <div className={styles.dayHeader}>{dayLabel}</div>
                            {/* blank cells */}
                            {slots.map((slot, sIdx) => (
                                <div
                                    key={slot}
                                    className={styles.cell}
                                    style={{ height: PX_PER_MIN * STEP_MINUTES }}
                                >

                                    {/* {dIdx === 0 && sIdx === 0 && (
                                            <button className={styles.addBtn} onClick={(e) => {
                                                e.stopPropagation();                // don't trigger the cell click twice
                                                handleAdd({ dayIdx: dIdx, slotIdx: sIdx });
                                            }}>
                                                <span className={styles.plus}>+</span>Add&nbsp;new
                                            </button>
                                        )} */}
                                </div>
                            ))}


                            {/* events */}
                            {events
                                .filter((e) => e.dayIdx === dIdx && isValidEvent(e))
                                .map((e) => {
                                    const startMins = getStartMinutes(e);
                                    const endMins = getEndMinutes(e, startMins);
                                    const durationMins = Math.max(1, endMins - startMins);

                                    return (
                                        <div
                                            key={e.id}
                                            className={styles.event}
                                            style={{
                                                top: HEADER_HEIGHT + startMins * PX_PER_MIN,
                                                height: Math.max(PX_PER_MIN * STEP_MINUTES, durationMins * PX_PER_MIN),
                                            }}
                                            onClick={(ev) => {
                                                ev.stopPropagation();
                                                handleModify({ e });
                                            }}
                                        >
                                            <span className={styles.eventType}>{e.building}</span>
                                            <span className={styles.eventTitle}>{e.classRoom}</span>
                                            <span
                                                className={styles.closeBtn}
                                                onClick={(ev) => {
                                                    ev.stopPropagation();
                                                    handleDelete({ e });
                                                }}
                                            >
                                                ×
                                            </span>
                                        </div>
                                    );
                                })}

                            {isTodayInThisWeek && dIdx === todayIdx && (() => {
                                const gridStartMins = slotToMinutes(slots[0]); // 00:00 if 24-hr grid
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
                                            background: "#ef4444", // red
                                            zIndex: 5,
                                            pointerEvents: "none",
                                        }}
                                    >
                                        {/* small dot like Google Calendar */}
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
                onAdd={onAdd}
                onEdit={onEdit}
                open={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setPendingSlot(null);
                }}
                // prefill the modal
                initialDayIdx={pendingSlot?.dayIdx ?? 0}
                initialStartIdx={pendingSlot?.startIdx ?? 0}
                initialEndIdx={pendingSlot?.endIdx ?? 1}
                initialDateStart={pendingSlot?.dateStart ?? ""}      // "02-17-2025"
                initialDateEnd={pendingSlot?.dateEnd ?? ""}
                initialBuilding={pendingSlot?.building ?? ""}
                initialClassRoom={pendingSlot?.classRoom ?? ""}
                isEditing={pendingSlot?.isEditing ?? false}
                id={pendingSlot?.id ?? null}
            />
        </div >
    );
}
