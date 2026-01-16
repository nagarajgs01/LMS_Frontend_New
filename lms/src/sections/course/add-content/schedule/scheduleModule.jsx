import { useEffect, useRef, useState } from "react";

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

const STEP_MINUTES = 5;

const buildTimeOptions = () => {
  const out = [];
  for (let m = 0; m < 24 * 60; m += STEP_MINUTES) {
    const hh = String(Math.floor(m / 60)).padStart(2, "0");
    const mm = String(m % 60).padStart(2, "0");
    out.push({ label: `${hh}:${mm}`, value: m });
  }
  return out;
};

const minsToTime = (mins) => {
  const hh = String(Math.floor(mins / 60)).padStart(2, "0");
  const mm = String(mins % 60).padStart(2, "0");
  return `${hh}:${mm}:00`;
};

const TIME_OPTIONS = buildTimeOptions();

function todayYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ScheduleModal({ onAdd, onEdit, open, onClose, initialDayIdx = 0, initialStartMins = 0, initialEndMins = 0, initialDateStart = "", initialDateEnd = "", initialBuilding = "", initialClassRoom = "", isEditing = false, id = null }) {
  const [dayIdx, setDayIdx] = useState(initialDayIdx);
  const [startMins, setStartMins] = useState(initialStartMins);
  const [endMins, setEndMins] = useState(initialEndMins);
  const [dateStart, setDateStart] = useState(initialDateStart); // 02/17/2025
  const [dateEnd, setDateEnd] = useState(initialDateEnd);     // 05/17/2025
  const [building, setBuilding] = useState(initialBuilding);
  const [classRoom, setClassRoom] = useState(initialClassRoom);
  useEffect(() => {
    setDateStart(initialDateStart);
    setDateEnd(initialDateEnd);
  }, [initialDateStart, initialDateEnd]);

  useEffect(() => {
    setStartMins(initialStartMins);
    setEndMins(initialEndMins);
  }, [initialStartMins, initialEndMins]);


  useEffect(() => {
    setBuilding(initialBuilding);
    setClassRoom(initialClassRoom);
  }, [initialBuilding, initialClassRoom]);

  if (!open) return null;

  // keep end after start
  // useEffect(() => {
  //   if (endIdx <= startIdx) setEndIdx(Math.min(startIdx + 1, timeSlots.length - 1));
  // }, [startIdx, endIdx]);

  const handleCreate = () => {
    if (isEditing) {
      onEdit({ id, dayIdx, startMins, endMins, dateStart, dateEnd, building, classRoom });
    } else {
      onAdd({
        dayIdx,
        startTime: minsToTime(startMins),
        endTime: minsToTime(endMins),
        dateStart,
        dateEnd,
        building,
        classRoom
      });
      
    }
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-2xl font-semibold text-slate-800">Schedule</h2>
        <p className="mt-1 text-slate-400">Add professor class time and location</p>

        {/* Class Time */}
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold text-slate-600">Class Time</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            {/* Day */}
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Day</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dayIdx}
                onChange={(e) => setDayIdx(Number(e.target.value))}
              >
                {daysOfWeek.map((d, i) => (
                  <option key={d} value={i}>{d}</option>
                ))}
              </select>
            </label>

            {/* Start */}
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Start</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={startMins}
                onChange={e => setStartMins(Number(e.target.value))}
              >
                {TIME_OPTIONS.map(t => (
                  <option key={t.value} value={t.value}>{t.label}</option>
                ))}
              </select>

            </label>

            {/* End */}
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>End</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={endMins}
                onChange={(e) => setEndMins(Number(e.target.value))}
              >
                {TIME_OPTIONS.map(t => (
                  <option
                    key={t.value}
                    value={t.value}
                    disabled={t.value <= startMins}
                  >
                    {t.label}
                  </option>
                ))}
              </select>


            </label>
          </div>
        </fieldset>

        {/* Class Duration */}
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold text-slate-600">Class Duration</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Start</span>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dateStart}
                onChange={(e) => setDateStart(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>End</span>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dateEnd}
                min={dateStart}
                onChange={(e) => setDateEnd(e.target.value)}
              />
            </label>
          </div>
        </fieldset>

        {/* Classroom */}
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold text-slate-600">Classroom</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Building</span>
              <input
                type="text"
                placeholder="e.g., Engineering Building"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={building}
                onChange={(e) => setBuilding(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Room</span>
              <input
                type="text"
                placeholder="e.g., Room #200"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={classRoom}
                onChange={(e) => setClassRoom(e.target.value)}
              />
            </label>
          </div>
        </fieldset>

        {/* Actions */}
        <div className="mt-6 flex justify-end gap-3">
          <button
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="cursor-pointer rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-600"
            onClick={handleCreate}
            disabled={endMins <= startMins || dateEnd < dateStart}
            title={endMins <= startMins ? "End time must be after start time" : undefined}
          >
            {isEditing ? "Edit" : "Create"}
          </button>
        </div>
      </div>
    </div>
  );
}