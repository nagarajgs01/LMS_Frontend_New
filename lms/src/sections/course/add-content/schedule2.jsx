import React, { useState, useMemo } from "react";
import styles from "./schedule.module.scss";

const ONE_DAY = 24 * 60 * 60 * 1000;

export default function Schedule({
    events = [],
    onAdd,
    slots = ["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00"],
    initialMonday = new Date("2025-06-02T00:00:00"),
}) {
    const [monday, setMonday] = useState(new Date(initialMonday));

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

    return (
        <div className={styles.scheduleContainer}>
            {/* top bar */}
            <div className={styles.headerRow}>
                <h3 className={styles.title}>Schedule</h3>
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
                                    onClick={() => onAdd && onAdd({ dayIdx: dIdx, slotIdx: sIdx })}
                                >
                                    {dIdx === 0 && sIdx === 0 && (
                                        <button className={styles.addBtn}>
                                            <span className={styles.plus}>+</span>Add&nbsp;new
                                        </button>
                                    )}
                                </div>
                            ))}


                            {/* events */}
                            {events
                                .filter((e) => e.dayIdx === dIdx)
                                .map((e) => (
                                    <div
                                        key={e.id}
                                        className={styles.event}
                                        style={{
                                            top: e.slotIdx * 40 + 40,
                                            height: e.duration * 40,
                                        }}
                                    >
                                        <span className={styles.eventType}>{e.type}</span>
                                        <span className={styles.eventTitle}>{e.title}</span>
                                    </div>
                                ))}
                        </div>
                    ))}
                </div>
            </div>
        </div >
    );
}
