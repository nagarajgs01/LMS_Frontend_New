import React, { useEffect, useState } from "react";

const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const STEP = 5;
const timeSlots = Array.from({ length: (24 * 60) / STEP }, (_, i) => {
  const mins = i * STEP;
  const hh = String(Math.floor(mins / 60)).padStart(2, "0");
  const mm = String(mins % 60).padStart(2, "0");
  return `${hh}:${mm}`;
});

type Props = {
  onAdd?: (payload: any) => void | Promise<void>;
  onEdit?: (payload: any) => void | Promise<void>;
  open: boolean;
  onClose: () => void;
  initialDayIdx?: number;
  initialStartIdx?: number;
  initialEndIdx?: number;
  initialDateStart?: string;
  initialDateEnd?: string;
  initialBuilding?: string;
  initialClassRoom?: string;
  isEditing?: boolean;
  id?: any;
  isReadOnly?: boolean;
};

export default function ScheduleModal({
  onAdd,
  onEdit,
  open,
  onClose,
  initialDayIdx = 0,
  initialStartIdx = 0,
  initialEndIdx = 1,
  initialDateStart = "",
  initialDateEnd = "",
  initialBuilding = "",
  initialClassRoom = "",
  isEditing = false,
  id = null,
  isReadOnly = false,
}: Props) {
  const safeStart = Number.isFinite(initialStartIdx) ? initialStartIdx : 0;
  const safeEnd = Number.isFinite(initialEndIdx) ? initialEndIdx : Math.min(safeStart + 1, timeSlots.length - 1);

  const [dayIdx, setDayIdx] = useState(initialDayIdx);
  const [startIdx, setStartIdx] = useState(safeStart);
  const [endIdx, setEndIdx] = useState(safeEnd);
  const [dateStart, setDateStart] = useState(initialDateStart);
  const [dateEnd, setDateEnd] = useState(initialDateEnd);
  const [building, setBuilding] = useState(initialBuilding);
  const [classRoom, setClassRoom] = useState(initialClassRoom);

  useEffect(() => {
    setDayIdx(initialDayIdx);
    setStartIdx(safeStart);
    setEndIdx(safeEnd);
  }, [initialDayIdx, initialStartIdx, initialEndIdx]);

  useEffect(() => {
    setDateStart(initialDateStart);
    setDateEnd(initialDateEnd);
  }, [initialDateStart, initialDateEnd]);

  useEffect(() => {
    setBuilding(initialBuilding);
    setClassRoom(initialClassRoom);
  }, [initialBuilding, initialClassRoom]);

  if (!open) return null;

  const handleCreate = () => {
    const payload = {
      id,
      dayIdx,
      startIdx,
      endIdx,
      dateStart,
      dateEnd,
      building,
      classRoom,
    };

    if (isEditing) {
      if (onEdit) onEdit(payload);
    } else {
      if (onAdd) onAdd(payload);
    }
    // Note: outer component will close modal after calling onAdd/onEdit
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="w-full max-w-xl rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="text-2xl font-semibold text-slate-800">Schedule</h2>
        <p className="mt-1 text-slate-400">Add class time and location</p>

        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold text-slate-600">Class Time</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Day</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dayIdx}
                disabled={isReadOnly}
                onChange={(e) => setDayIdx(Number(e.target.value))}
              >
                {daysOfWeek.map((d, i) => (
                  <option key={d} value={i}>{d}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Start</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={startIdx}
                disabled={isReadOnly}
                onChange={(e) => setStartIdx(Number(e.target.value))}
              >
                {timeSlots.map((t, i) => (
                  <option key={`start-${t}`} value={i}>{t}</option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>End</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={endIdx}
                disabled={isReadOnly}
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

        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold text-slate-600">Class Duration</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>Start</span>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dateStart}
                disabled={isReadOnly}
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
                disabled={isReadOnly}
                onChange={(e) => setDateEnd(e.target.value)}
              />
            </label>
          </div>
        </fieldset>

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
                disabled={isReadOnly}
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
                disabled={isReadOnly}
                onChange={(e) => setClassRoom(e.target.value)}
              />
            </label>
          </div>
        </fieldset>

        <div className="mt-6 flex justify-end gap-3">
          <button
            className="cursor-pointer rounded-xl border border-slate-200 bg-white px-4 py-2 text-slate-700 hover:bg-slate-50"
            onClick={onClose}
          >
            Cancel
          </button>
          {!isReadOnly && (
            <button
              className="cursor-pointer rounded-xl bg-indigo-500 px-4 py-2 font-semibold text-white hover:bg-indigo-600"
              onClick={handleCreate}
            >
              {isEditing ? "Save" : "Create"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}