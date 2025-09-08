import { useEffect, useState, useRef, useMemo } from "react";
import styles from "./modal.module.scss";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const HOW_TO_JOIN = { FREE: "FREE", APPROVAL: "APPROVAL" };

export default function CreateGroupModal({ open, onClose, courseId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const GROUPING_API_DOMAIN = import.meta.env.VITE_GROUPING_API_DOMAIN_NAME?.replace(/\/$/, "");

  // --- state ---
  const [summary, setSummary] = useState("");
  const [howToJoin, setHowToJoin] = useState(HOW_TO_JOIN.FREE);
  const [desc, setDesc] = useState("");
  const [autoAssign, setAutoAssign] = useState(false);
  const containerRef = useRef(null);

  // ✅ 기본값 20 제거: 문자열로 시작
  const [totalStudents, setTotalStudents] = useState(""); // 전체 인원 (직접 입력)
  const [numStudents, setNumStudents] = useState("");     // 그룹당 인원 (직접 입력)

  const commonProps = {
    contentEditable: true,
    suppressContentEditableWarning: true,
    ref: (el) => {
      if (el && el.innerHTML !== desc) el.innerHTML = desc;
    },
    onInput: (e) => setDesc(e.currentTarget.innerHTML),
    className:
      "w-full min-h-[10rem] rounded p-2 focus:outline-none overflow-hidden",
    "data-placeholder": "Type your description...",
  };

  // 모달 열릴 때 초기화
  useEffect(() => {
    if (!open) return;
    setDesc("");
    setSummary("");
    setHowToJoin(HOW_TO_JOIN.FREE);
    // ✅ 기본값 강제 세팅 제거 (빈값으로 초기화)
    setTotalStudents("");
    setNumStudents("");

    const onEsc = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onEsc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onEsc);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  // 포커스
  useEffect(() => {
    if (open) containerRef.current?.focus();
  }, [open]);

  // 미리보기: 생성될 그룹 수
  const groupsToCreate = useMemo(() => {
    const total = Number(totalStudents);
    const per = Number(numStudents);
    if (!total || !per || per <= 0) return 0;
    return Math.ceil(total / per);
  }, [totalStudents, numStudents]);

  // ⚠️ Hook들 다 선언한 뒤에 조건부 return (Hook 순서 에러 방지)
  if (!open) return null;

  const publish = async () => {
    const confirm = window.confirm("Are you sure you want to create group(s)?");
    if (!confirm) return;

    const total = Number(totalStudents);
    const perGroup = Number(numStudents);

    if (!GROUPING_API_DOMAIN) {
      alert("Missing VITE_GROUPING_API_DOMAIN_NAME");
      return;
    }
    if (!courseId) {
      alert("Missing courseId.");
      return;
    }
    if (!total || total < 1) {
      alert("Enter total students first.");
      return;
    }
    if (!perGroup || perGroup < 1) {
      alert("Enter students per group (min 1).");
      return;
    }

    const n = Math.ceil(total / perGroup);
    const baseName = (summary || "Group").trim();
    const join_mode = howToJoin === HOW_TO_JOIN.FREE ? 1 : 0;

    try {
      // 순차 생성 (원하면 Promise.all로 병렬화 가능)
      for (let i = 1; i <= n; i++) {
        const name = `${baseName} ${i}`;
        const payload = {
          assignmentId: -1,
          courseId: parseInt(courseId),
          title: name,
          description: desc,
          group_name: name,
          max_student: perGroup, // 그룹당 인원
          join_mode,             // FREE=1, APPROVAL=0
        };

        await axios.post(`${GROUPING_API_DOMAIN}/grouping/teacher/add`, payload, {
          headers: { token: user.accessToken },
        });
      }

      onClose?.();
      window.location.reload();
    } catch (e) {
      console.error(e);
      alert("Failed to create groups.");
    }
  };

  return (
    <div className={styles.modalBackdrop} onClick={onClose}>
      <div
        className={styles.modalContent}
        ref={containerRef}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={styles.modalHeader}>
          <h2>Create Group</h2>
          <button onClick={onClose} className={styles.closeButton}>×</button>
        </div>

        <div className={styles.modalBody}>
          {/* Title Input */}
          <input
            type="text"
            value={summary}
            onChange={(e) => setSummary(e.target.value.slice(0, 100))}
            placeholder="Enter a one line summary, 100 characters or less"
            className={styles.titleInput}
          />

          {/* Meta rows */}
          <div className="mt-4 grid grid-cols-[220px_1fr] items-center gap-y-2 gap-x-6 text-sm text-slate-600">

            {/* Total students (직접 입력) */}
            <div className="flex items-center gap-2 text-slate-400">
              <span>Total students in course</span>
            </div>
            <div className="flex items-center gap-3">
              <input
                type="number"
                min={1}
                value={totalStudents}
                onChange={(e) => setTotalStudents(e.target.value)}
                placeholder="e.g., 100"
                className="h-9 w-40 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-200"
              />
            </div>

            {/* Students per group */}
            <div className="flex items-center gap-2 text-slate-400">
              <span>Students per group</span>
            </div>
            <div className="flex items-center gap-3 w-full">
              <input
                type="number"
                min={1}
                value={numStudents}
                onChange={(e) => setNumStudents(e.target.value)}
                placeholder="e.g., 10 or 20"
                className="h-9 w-40 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 outline-none focus:ring-2 focus:ring-indigo-200"
              />
              <span className="text-xs text-gray-500">
                {groupsToCreate > 0 ? `→ Will create ${groupsToCreate} group(s)` : ""}
              </span>
            </div>


            {/* How to join */}
            <div className="flex items-center gap-2 text-slate-400">
              <span>How to join</span>
            </div>
            <div className="flex items-center gap-6">
              {/* Free */}
              <div
                className={`flex cursor-pointer items-center gap-2 w-30 h-10 select-none 
                  ${howToJoin === HOW_TO_JOIN.FREE ? "text-indigo-600" : "text-slate-500"}`}
                onClick={() => setHowToJoin(HOW_TO_JOIN.FREE)}
              >
                <span
                  className={`cursor-pointer grid h-5 w-5 place-items-center rounded-full border 
                    ${howToJoin === HOW_TO_JOIN.FREE ? "border-indigo-500" : "border-slate-300"}`}
                >
                  {howToJoin === HOW_TO_JOIN.FREE && (
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  )}
                </span>
                <span>Free to join</span>
              </div>

              {/* Approval */}
              <div
                className={`flex cursor-pointer items-center gap-2 w-40 h-10 select-none 
                  ${howToJoin === HOW_TO_JOIN.APPROVAL ? "text-indigo-600" : "text-slate-500"}`}
                onClick={() => setHowToJoin(HOW_TO_JOIN.APPROVAL)}
              >
                <span
                  className={`cursor-pointer grid h-5 w-5 place-items-center rounded-full border 
                    ${howToJoin === HOW_TO_JOIN.APPROVAL ? "border-indigo-500" : "border-slate-300"}`}
                >
                  {howToJoin === HOW_TO_JOIN.APPROVAL && (
                    <span className="h-2.5 w-2.5 rounded-full bg-indigo-500" />
                  )}
                </span>
                <span>Approval required</span>
              </div>
            </div>
          </div>

          <div className="mt-4 mb-4 border-t border-slate-200"></div>

          {/* Description Input */}
          <div className="flex flex-col items-start relative">
            <div {...commonProps} />
            {desc === "" && (
              <div className="absolute top-2 left-2 text-gray-400 pointer-events-none">
                Type description here...
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className={styles.modalFooter}>
          <button className={styles.publishButtonDraft} onClick={onClose}>Cancel</button>
          <button
            className={styles.publishButton}
            onClick={publish}
            disabled={
              !GROUPING_API_DOMAIN ||
              !courseId ||
              !totalStudents ||
              Number(totalStudents) < 1 ||
              !numStudents ||
              Number(numStudents) < 1
            }
            title={
              !totalStudents ? "Enter total students first" :
              !numStudents ? "Enter students per group" : ""
            }
          >
            Publish
          </button>
        </div>
      </div>
    </div>
  );
}
