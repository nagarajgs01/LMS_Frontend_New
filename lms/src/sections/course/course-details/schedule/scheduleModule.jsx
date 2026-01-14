import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next"; //used for multi-language


const daysOfWeek = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
const timeSlots = [
  "09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00", "18:00"
];
function todayYMD() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function ScheduleModal({ onAdd, onEdit, open, onClose, initialDayIdx = 0, initialStartIdx = 0, initialEndIdx = 0, initialDateStart = "", initialDateEnd = "", initialBuilding = "", initialClassRoom = "", isEditing = false, id = null }) {
  const [dayIdx, setDayIdx] = useState(initialDayIdx);
  const [startIdx, setStartIdx] = useState(initialStartIdx);
  const [endIdx, setEndIdx] = useState(initialEndIdx);
  const [dateStart, setDateStart] = useState(initialDateStart); // 02/17/2025
  const [dateEnd, setDateEnd] = useState(initialDateEnd);     // 05/17/2025
  const [building, setBuilding] = useState(initialBuilding);
  const [classRoom, setClassRoom] = useState(initialClassRoom);
  const { t } = useTranslation("course");  //used for multi-language


  useEffect(() => {
    setDateStart(initialDateStart);
    setDateEnd(initialDateEnd);
  }, [initialDateStart, initialDateEnd]);

  useEffect(() => {
    setDayIdx(initialDayIdx);
    setStartIdx(initialStartIdx);
    setEndIdx(initialEndIdx);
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
        <h2 className="text-2xl font-semibold text-slate-800">{t("scheduleModal.title")}</h2>
        <p className="mt-1 text-slate-400">{t("scheduleModal.subtitle")}</p>

        {/* Class Time */}
        <fieldset className="mt-6">
          <legend className="mb-2 text-sm font-semibold text-slate-600">{t("scheduleModal.classTimeLegend")}</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">

            {/* Day */}
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>{t("scheduleModal.dayLabel")}</span>
              <select
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dayIdx}
                disabled={true}
                onChange={(e) => setDayIdx(Number(e.target.value))}
              >
                {daysOfWeek.map((_, i) => (
                  <option key={i} value={i}>
                    {t(`scheduleModal.dayOption${i}`)}
                  </option>
                ))}
              </select>
            </label>

            {/* Start */}
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>{t("scheduleModal.startLabel")}</span>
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
              <span>{t("scheduleModal.endLabel")}</span>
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
          <legend className="mb-2 text-sm font-semibold text-slate-600">{t("scheduleModal.classDurationLegend")}</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>{t("scheduleModal.startLabel")}</span>
              <input
                type="date"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={dateStart}
                disabled={true}
                onChange={(e) => setDateStart(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>{t("scheduleModal.endLabel")}</span>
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
          <legend className="mb-2 text-sm font-semibold text-slate-600">
            {t("scheduleModal.classroomLegend")}
          </legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>{t("scheduleModal.buildingLabel")}</span>
              <input
                type="text"
                placeholder={t("scheduleModal.buildingPlaceholder")}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-700"
                value={building}
                disabled={true}
                onChange={(e) => setBuilding(e.target.value)}
              />
            </label>
            <label className="flex flex-col gap-1 text-sm text-slate-600">
              <span>{t("scheduleModal.roomLabel")}</span>
              <input
                type="text"
                placeholder={t("scheduleModal.roomPlaceholder")}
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
            {t("scheduleModal.cancelButton")}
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