import React, { useState, useMemo } from "react";
import styles from "./schedule.module.scss";
import ScheduleModal from "./scheduleModule";
import { useTranslation } from "react-i18next"; //for Multi-language

const ONE_DAY = 24 * 60 * 60 * 1000;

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

function fmtYMD(d) {
    // Local YYYY-MM-DD for <input type="date"> (avoid UTC shift)
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
}


export default function Schedule({
    events = [],
    onAdd,
    onEdit,
    onDelete,
    slots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"]
}) {
    const [monday, setMonday] = useState(getThisWeeksMonday());
    const [modalOpen, setModalOpen] = useState(false);
    const { t, i18n } = useTranslation("course"); //for translation

    const [pendingSlot, setPendingSlot] = useState(null); // { dayIdx, slotIdx } | null
    const handleAdd = ({ dayIdx, slotIdx }) => {
        // let external handler run if provided
        const dateObj = addDays(monday, dayIdx);
        setPendingSlot({
            dayIdx,
            startIdx: slotIdx,
            endIdx: slotIdx + 1,
            dateStart: fmtYMD(dateObj),  // "02-17-2025" for <input type="date">
            dateEnd: fmtYMD(dateObj),
            building: "",
            classRoom: "",
            isEditing: false
        });
        setModalOpen(true);
    };
    const handleModify = ({ e }) => {
        setPendingSlot({
            id: e.id,
            dayIdx: e.dayIdx,
            startIdx: e.slotIdx,
            endIdx: e.duration + e.slotIdx,
            dateStart: e.dateStart,
            dateEnd: e.dateEnd,
            building: e.building,
            classRoom: e.classRoom,
            isEditing: true
        });
        setModalOpen(true);
    };
    const handleDelete = ({ e }) => {
        if (window.confirm(t("schedule.deleteConfirm"))) {
            onDelete(e);
        }
    };
    const addDays = (d, n) => new Date(d.getTime() + n * ONE_DAY);

    const locale = i18n.language?.startsWith("zh") ? "zh-CN" : "en-US";
    const year = monday.getFullYear();

    const niceDate = (d) =>
        d.toLocaleDateString(locale, { month: "short", day: "numeric" });

    const rangeLabel = `${monday.toLocaleDateString(locale, {
        month: "long",
    })} ${monday.getDate()} – ${niceDate(addDays(monday, 4))} ${year}`;

    const days = useMemo(
        () =>
            [...Array(5)].map((_, i) =>
                addDays(monday, i).toLocaleDateString(locale, {
                    weekday: "short",
                    day: "numeric",
                    month: "short",
                })
            ),
        [monday, locale]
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
        // if (eventStart )
        return true; // valid overlap
    };

    return (
        <div className={styles.card}>
            {/* top bar */}
            <div className={styles.sectionHeaderRow}>
                <h3>
                    {t("schedule.title")}
                </h3>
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
                        <div key={dIdx} className={styles.dayColumn}>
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
                                .map((e) => (
                                    <div
                                        key={e.id}
                                        className={styles.event}
                                        style={{
                                            top: e.slotIdx * 40 + 40,
                                            height: e.duration * 40,
                                        }}
                                        onClick={(ev) => {
                                            ev.stopPropagation();
                                            handleModify({ e })
                                        }}
                                    >
                                        <span className={styles.eventType}>{e.building}</span>
                                        <span className={styles.eventTitle}>{e.classRoom}</span>
                                        <span className={styles.closeBtn} onClick={(ev) => {
                                            ev.stopPropagation();
                                            handleDelete({ e })
                                        }}>×</span>
                                    </div>
                                ))}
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
                initialStartIdx={pendingSlot?.startIdx ?? 0}
                initialEndIdx={pendingSlot?.endIdx ?? 0}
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
