import React from 'react';
import styles from './schedule.module.scss';

const Schedule = () => {
    const days = ['Mon, 2 June', 'Tue, 3 June', 'Wed, 4 June', 'Thu, 5 June', 'Fri, 6 June'];
    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00'];
    const events = [
        { day: 1, start: '09:00', end: '10:00', title: 'Room #200', type: 'I-A' },
        { day: 2, start: '10:00', end: '11:00', title: 'Room #200', type: 'I-A' },
    ];

    return (
        <div className={styles.scheduleContainer}>
            <h3 className={styles.title}>Schedule</h3>
            <div className={styles.scheduleGrid}>
                <div className={styles.timeColumn}>
                    {timeSlots.map(time => (
                        <div key={time} className={styles.timeSlot}>{time}</div>
                    ))}
                </div>
                <div className={styles.daysContainer}>
                    {days.map((day, dayIndex) => (
                        <div key={dayIndex} className={styles.dayColumn}>
                            <div className={styles.dayHeader}>{day}</div>
                            {timeSlots.map(time => (
                                <div key={time} className={styles.cell}></div>
                            ))}
                            {events.filter(event => event.day === dayIndex).map((event, eventIndex) => {
                                const start = timeSlots.indexOf(event.start);
                                const end = timeSlots.indexOf(event.end);
                                const duration = end - start;
                                return (
                                    <div
                                        key={eventIndex}
                                        className={styles.event}
                                        style={{ top: `${start * 40 + 40}px`, height: `${duration * 40}px` }}
                                    >
                                        <span className={styles.eventType}>{event.type}</span>
                                        <span className={styles.eventTitle}>{event.title}</span>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default Schedule; 