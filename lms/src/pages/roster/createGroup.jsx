import { useEffect, useState, useRef } from "react";
import styles from "./modal.module.scss";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
const HOW_TO_JOIN = { FREE: "FREE", APPROVAL: "APPROVAL" };

export default function CreateGroupModal({ open, onClose, courseId }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const GROUPING_API_DOMAIN = import.meta.env.VITE_GROUPING_API_DOMAIN_NAME;
  const [summary, setSummary] = useState("");
  const [howToJoin, setHowToJoin] = useState(HOW_TO_JOIN.FREE);
  const [desc, setDesc] = useState("");
  const [autoAssign, setAutoAssign] = useState(false);
  const containerRef = useRef(null);
  const [numStudents, setNumStudents] = useState(0);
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
  useEffect(() => {
    if (!open) return;
    setDesc("");
    setSummary("");
    setNumStudents(0);
    setHowToJoin(HOW_TO_JOIN.FREE);
    const onEsc = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onEsc);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onEsc);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);  
  // Simple focus move to modal on open (no full trap)
  useEffect(() => {
    if (open) containerRef.current?.focus();
  }, [open]);

  if (!open) return null;

  const publish = async () => {
    // onPublish?.({ summary, howToJoin, desc, autoAssign });
    const confirm = window.confirm("Are you sure you want to create this group?");
    if (!confirm) return;
    const payload = {
      assignmentId: -1,
      courseId: parseInt(courseId),
      title: summary,
      description: desc,
      group_name: summary,
      max_student: 300,
      join_mode: howToJoin === HOW_TO_JOIN.FREE ? 1 : 0
    }
    const response = await axios.post(`${GROUPING_API_DOMAIN}/grouping/teacher/add`, payload, {
      headers: {
        'token': user.accessToken,
      }
    });
    // console.log(response);
    onClose?.();
    window.location.reload();
  };
  return (
    
    <div className={styles.modalBackdrop} onClick={onClose}>
    <div
        className={styles.modalContent}
        ref={containerRef}
        onClick={e => e.stopPropagation()}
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
            <div className="mt-4 grid grid-cols-[220px_1fr] items-center gap-y-4 gap-x-6 text-sm text-slate-600">

              {/* Number of students */}
              {/* <div className="flex items-center gap-2 text-slate-400">
                <span>Number of students</span>
              </div>
              <div>
                <input
                  type="number"
                  min={0}
                  value={numStudents}
                  onChange={(e) => setNumStudents(Number(e.target.value))}
                  className="h-9 w-40 rounded-xl border border-slate-200 bg-white px-3 text-slate-900 
                            outline-none focus:ring-2 focus:ring-indigo-200"
                />
              </div> */}

             {/* How to join */}
            <div className="mt-[-1.5rem] flex items-center gap-2 text-slate-400">
              {/* <img src="/icons/user-add.svg" alt="" className="h-4 w-4" /> */}
              <span>How to join</span>
            </div>
            <div className="mt-[-1.5rem] flex items-center gap-6">
              <div
              className={`flex cursor-pointer items-center gap-2 w-30 h-10 select-none 
                ${howToJoin === HOW_TO_JOIN.FREE ? 'text-indigo-600' : 'text-slate-500'}`}
                onClick={() => {
                  setHowToJoin(HOW_TO_JOIN.FREE);
                }}
              >
                <span
                  className={`cursor-pointer grid h-5 w-5 place-items-center rounded-full border 
                              ${howToJoin === HOW_TO_JOIN.FREE ? 'border-indigo-500' : 'border-slate-300'}`}
                              onClick={() => {
                                setHowToJoin(HOW_TO_JOIN.FREE);
                              }}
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
                            ${howToJoin === HOW_TO_JOIN.APPROVAL ? 'text-indigo-600' : 'text-slate-500'}`}
              
                            onClick={() => {
                              setHowToJoin(HOW_TO_JOIN.APPROVAL);
                            }}
              >
                <span
                  className={`cursor-pointer grid h-5 w-5 place-items-center rounded-full border 
                              ${howToJoin === HOW_TO_JOIN.APPROVAL ? 'border-indigo-500' : 'border-slate-300'}`}
                              onClick={() => {
                                setHowToJoin(HOW_TO_JOIN.APPROVAL);
                              }}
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
                {/* Description Textarea */}
                {/* <div className="flex items-start w-full mt-[-1.2rem] min-h-[20rem]">
                </div> */}
                <div {...commonProps} />
                {desc === "" && (
                  <div className="absolute top-2 left-2 text-gray-400 pointer-events-none">
                    Type description here...
                  </div>
                )}
            </div>
            {/* File Upload */}
            {/* <div className="mt-20"/> */}
            {/* <FileUpload file={file} setFile={setFile}/> */}
        </div>
        {/* Publish Button */}
        <div className={styles.modalFooter}>
            <button className={styles.publishButtonDraft} onClick={onClose}>Cancel</button> 
            <button className={styles.publishButton} onClick={publish}>Publish</button>
        </div>
    </div>
</div>
  );
}
