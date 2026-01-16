import { useEffect, useRef, useState } from "react";

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const STEP_MINUTES = 5; // keep same as schedule grid
const timeSlots = Array.from({ length: (24 * 60) / STEP_MINUTES }, (_, i) => {
  const mins = i * STEP_MINUTES;
  const hh = String(Math.floor(mins / 60)).padStart(2, "0");
  const mm = String(mins % 60).padStart(2, "0");
  return `${hh}:${mm}`;
});

function todayYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ScheduleModal({ onAdd, onEdit, open, onClose, initialDayIdx = 0, initialStartIdx = 0, initialEndIdx = 0, initialDateStart = "", initialDateEnd = "", initialBuilding = "", initialClassRoom = "", isEditing = false, id = null }) {
  const [dayIdx, setDayIdx] = useState(initialDayIdx);
  const safeStart = Number.isFinite(initialStartIdx) ? initialStartIdx : 0;
  const safeEnd = Number.isFinite(initialEndIdx) ? initialEndIdx : Math.min(safeStart + 1, timeSlots.length - 1);

  const [startIdx, setStartIdx] = useState(safeStart);
  const [endIdx, setEndIdx] = useState(safeEnd);

  const [dateStart, setDateStart] = useState(initialDateStart); // 02/17/2025
  const [dateEnd, setDateEnd] = useState(initialDateEnd);     // 05/17/2025
  const [building, setBuilding] = useState(initialBuilding);
  const [classRoom, setClassRoom] = useState(initialClassRoom);
  useEffect(() => {
    setDateStart(initialDateStart);
    setDateEnd(initialDateEnd);
  }, [initialDateStart, initialDateEnd]);

  useEffect(() => {
    const s = Number.isFinite(initialStartIdx) ? initialStartIdx : 0;
    const e = Number.isFinite(initialEndIdx) ? initialEndIdx : Math.min(s + 1, timeSlots.length - 1);

    setDayIdx(initialDayIdx);
    setStartIdx(s);
    setEndIdx(e);
  }, [initialDayIdx, initialStartIdx, initialEndIdx]);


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
      onEdit({ id, dayIdx, startIdx, endIdx, dateStart, dateEnd, building, classRoom });
    } else {
      onAdd({ dayIdx, startIdx, endIdx, dateStart, dateEnd, building, classRoom });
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
                disabled={true}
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
                value={startIdx}
                disabled={true}
                onChange={(e) => setStartIdx(Number(e.target.value))}
              >
                {timeSlots.map((t, i) => (
                  <option key={`start-${t}`} value={i}>{t}</option>
                ))}
              </select>
            </label>

            {/* End */}
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>End</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={endIdx}
                disabled={true}
                onChange={(e) => setEndIdx(Number(e.target.value))}
              >
                {timeSlots.map((t, i) => (
                  <option key={`end-${t}`} value={i} disabled={i <= startIdx}>
                    {t}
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
                disabled={true}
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
                disabled={true}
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
                disabled={true}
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
                disabled={true}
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
          {/* <button
              className="cursor-pointer rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-600"
              onClick={handleCreate}
              disabled={endIdx <= startIdx || dateEnd < dateStart}
              title={endIdx <= startIdx ? "End time must be after start time" : undefined}
            >
              {isEditing ? "Edit" : "Create"}
            </button> */}
        </div>
      </div>
    </div>
  );
}