import React, { useState, useMemo } from "react";
import styles from "./schedule.module.scss";
import ScheduleModal from "./scheduleModule";


const ONE_DAY = 24 * 60 * 60 * 1000;
const MINUTES_PER_HOUR = 60;
const PX_PER_HOUR = 40;
const PX_PER_MIN = PX_PER_HOUR / MINUTES_PER_HOUR;
const HEADER_HEIGHT = 40;


const toNum = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
};

function getThisWeeksMonday() {
    const today = new Date();
    const day = today.getDay(); // Sunday = 0, Monday = 1, ..., Saturday = 6
    const diff = today.getDate() - day + (day === 0 ? -6 : 1);
    // if today is Sunday (0), go back 6 days; otherwise go back to Monday
    return new Date(today.setDate(diff));
}

const timeToMinutes = (t) => {
    if (!t) return 0;
    // supports "13:00", "13:00:00", "10:32"
    const s = String(t).trim();
    const m = s.match(/^(\d{1,2}):(\d{2})(?::\d{2})?$/);
    if (!m) return 0;
    const hh = Number(m[1]);
    const mm = Number(m[2]);
    return hh * 60 + mm;
};

const minutesToTime = (mins) => {
    const hh = String(Math.floor(mins / 60)).padStart(2, "0");
    const mm = String(mins % 60).padStart(2, "0");
    return `${hh}:${mm}:00`; // backend format
};

const slotToMinutes = (slotStr) => {
    const [hh, mm = 0] = String(slotStr).split(":").map(Number);
    return hh * 60 + mm;
};

const getEventStartMins = (e, slots) => {
    if (e?.startTime) return timeToMinutes(e.startTime);

    const sm = toNum(e?.startMins);
    if (sm != null) return sm;

    const sIdx = toNum(e?.startIdx);
    if (sIdx != null) return slotToMinutes(slots[0]) + sIdx * 60;

    const slotIdx = toNum(e?.slotIdx);
    if (slotIdx != null) return slotToMinutes(slots[0]) + slotIdx * 60;

    return slotToMinutes(slots[0]);
};

const getEventEndMins = (e, startMins, slots) => {
    if (e?.endTime) return timeToMinutes(e.endTime);

    const em = toNum(e?.endMins);
    if (em != null) return em;

    const eIdx = toNum(e?.endIdx);
    if (eIdx != null) return slotToMinutes(slots[0]) + eIdx * 60;

    const dur = toNum(e?.duration);
    if (dur != null) return startMins + dur * 60;

    return startMins + 60;
};




function fmtUS(d) {
    // -> "02/17/2025"
    return d.toLocaleDateString("en-US", {
        month: "2-digit",
        day: "2-digit",
        year: "numeric",
    });
}


function fmtYMD(d) {
    // Local YYYY-MM-DD for <input type="date"> (avoid UTC shift)
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}


const buildHourSlots = () =>
    Array.from({ length: 24 }, (_, h) => `${String(h).padStart(2, "0")}:00`);

export default function Schedule({
    events = [],
    onAdd,
    onEdit,
    onDelete,
    slots = buildHourSlots(),
}) {
    const [monday, setMonday] = useState(getThisWeeksMonday());
    const [modalOpen, setModalOpen] = useState(false);
    const [pendingSlot, setPendingSlot] = useState(null); // { dayIdx, slotIdx } | null
    const handleAdd = ({ dayIdx, slotIdx }) => {
        // let external handler run if provided
        const dateObj = addDays(monday, dayIdx);
        const [hh, mm = 0] = slots[slotIdx].split(":").map(Number);
        const startMins = hh * 60 + mm;

        const endMins = startMins + 60; // default 1 hour
        setPendingSlot({
            dayIdx,
            startMins,
            endMins,
            dateStart: fmtYMD(dateObj),  // "02-17-2025" for <input type="date">
            dateEnd: fmtYMD(dateObj),
            building: "",
            classRoom: "",
            isEditing: false
        });
        setModalOpen(true);
    };

    const handleModify = ({ e }) => {
        const startMins = getEventStartMins(e, slots);
        const endMins = getEventEndMins(e, startMins, slots);

        setPendingSlot({
            id: e.id,
            dayIdx: e.dayIdx,
            startMins,
            endMins,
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
    const addDays = (d, n) => new Date(d.getTime() + n * ONE_DAY);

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
            <div className={styles.scheduleGrid}>
                {/* times */}
                <div className={styles.timeColumn}>
                    {slots.map((t) => (
                        <div
                            key={t}
                            className={
                                styles.timeSlot
                            }
                        >
                            {t}
                        </div>
                    ))}
                </div>

                {/* day columns */}
                <div className={styles.daysContainer}>
                    {days.map((dayLabel, dIdx) => (
                        <div key={dayLabel} className={styles.dayColumn}>
                            <div className={styles.dayHeader}>{dayLabel}</div>
                            {/* blank cells */}
                            {slots.map((slot, sIdx) => (
                                <div
                                    key={slot}
                                    className={styles.cell}
                                    onClick={() => handleAdd({ dayIdx: dIdx, slotIdx: sIdx })}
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
                                      
                                    const startMins = getEventStartMins(e, slots);
                                    const endMins = getEventEndMins(e, startMins, slots);

                                    const durationMins = Math.max(1, endMins - startMins);

                                    const gridStartMins = slotToMinutes(slots[0]);
                                    const gridEndMins = slotToMinutes(slots[slots.length - 1]) + 60

                                    const rawTopMins = startMins - gridStartMins;
                                    const topMins = Math.max(0, rawTopMins);

                                    const clampedStart = Math.max(startMins, gridStartMins);
                                    const clampedEnd = Math.min(endMins, gridEndMins);
                                    const clampedDuration = Math.max(1, clampedEnd - clampedStart);



                                    return (
                                        <div
                                            key={e.id}
                                            className={styles.event}
                                            style={{
                                                top: HEADER_HEIGHT + topMins * PX_PER_MIN,
                                                height: clampedDuration * PX_PER_MIN,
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

                        </div>
                    ))}
                </div>
            </div>
            <ScheduleModal
                onAdd={onAdd}
                open={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setPendingSlot(null);
                }}
                onEdit={onEdit}
                // prefill the modal
                initialDayIdx={pendingSlot?.dayIdx ?? 0}
                initialStartMins={pendingSlot?.startMins ?? 0}
                initialEndMins={pendingSlot?.endMins ?? 60}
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
