import React, { useState } from "react";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  format,
  subMonths,
  addMonths,
  isSameMonth,
  isSameDay
} from "date-fns";

import "./LearningScheduleComponent.scss";

const LearningScheduleComponent = () => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const today = new Date();
  const [selectedDate, setSelectedDate] = useState(today);
  const scheduleItems = [
    {
      title: "MBA Essentials",
      time: "12:00 - 13:00",
      icon: "icons/schedule/teacher.png",
      actionType: "button", // can be "button" or "icon"
      actionContent: "Join",
    },
    {
      title: "Literature Exam",
      time: "14:00 - 15:00",
      icon: "icons/schedule/document-text.png",
      actionType: "icon",
      actionIcon: "icons/schedule/more.png",
      actionAlt: "more",
    },
  ];

  const renderHeader = () => (
    <div className="flex justify-between items-center mb-4 py-1 px-3 rounded-lg border border-[rgba(226,232,240,1)]">
      <button
        aria-label="Previous Month"
        className="hover:text-indigo-600 focus:outline-none cursor-pointer"
        onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
      >
        <img src="icons/schedule/arrow-left.png" alt="arrow-left" />
      </button>
      <h2 className="text-lg font-medium">{format(currentMonth, "MMMM yyyy")}</h2>
      <button
        aria-label="Next Month"
        className="hover:text-indigo-600 focus:outline-none cursor-pointer"
        onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
      >
        <img src="icons/schedule/arrow-right.png" alt="arrow-right" />
      </button>
    </div>
  );

  const renderDays = () => {
    const days = ["M", "T", "W", "T", "F", "S", "S"];
    return (
      <div className="grid grid-cols-7 text-center text-sm text-gray-500">
        {days.map((day, idx) => (
          <div key={idx}>{day}</div>
        ))}
      </div>
    );
  };
  const renderCells = () => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart, { weekStartsOn: 1 });
    const endDate = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const rows = [];
    let days = [];
    let day = startDate;

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        const formattedDate = format(day, "d");
        const dateStr = format(day, "yyyy-MM-dd");
        const isSelected = selectedDate && isSameDay(day, selectedDate);
        const isEvent = dateStr === "2025-03-04";
        const isCurrentMonth = isSameMonth(day, monthStart);
        const thisDay = day;
        days.push(
          <div
            key={formattedDate}
            onClick={() => {setSelectedDate(thisDay);}}
            className={`ml-1 h-8 w-8 flex items-center justify-center text-sm cursor-pointer
              ${isSelected ? "bg-[rgba(86,111,232,1)] text-white font-semibold rounded-xl" : ""}
              ${!isCurrentMonth ? "text-gray-300" : ""}
              transition`}
          >
            {formattedDate}
            {isEvent && (
              <span className="relative top-3.5 right-1.5 w-1.5 h-1.5 bg-[rgba(86,111,232,1)] rounded-full" />
            )}
          </div>
        );
        day = addDays(day, 1);
      }

      rows.push(
        <div key={`week-${day}`} className="grid grid-cols-7">
          {days}
        </div>
      );
      days = [];
    }

    return <div className="space-y-2">{rows}</div>;
  };

  return (
    <div className="learning-schedule-container">
      <h1 className="font-semibold text-[1.2rem] text-primary-color ml-1">Learning Schedule</h1>
      <div className="horizontal-line"></div>
      <div className="schedule-container">
        <div className="min-w-[300px] w-1/2 p-3 mx-auto mt-[-0.5rem]">
          {renderHeader()}
          {renderDays()}
          {renderCells()}
        </div>
        <div className="horizontal-line"></div>
        <div className="schedule-items">
        {scheduleItems.map((item, idx) => (
          <div className="schedule-item" key={idx}>
            <img src={item.icon} alt="icon" />
            <div className="schedule-item-content">
              <h3>{item.title}</h3>
              <p>{item.time}</p>
            </div>
            <div className="spacer"></div>
            {/* {item.actionType === "button" ? (
              <button className="join-button">{item.actionContent}</button>
            ) : (
              <img className="action-icon" src={item.actionIcon} alt={item.actionAlt} />
            )} */}
            <img className="cursor-pointer" src="/icons/schedule/check.png" alt="check" />
          </div>
        ))}
          <div className="schedule-item-last"> 
            <img className="schedule-item-last-icon" src="icons/schedule/add.png" alt="add" />
            <p>Add new Schedule</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningScheduleComponent;
