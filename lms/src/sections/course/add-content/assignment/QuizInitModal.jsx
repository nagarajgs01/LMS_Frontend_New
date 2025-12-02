import React from "react";
import modalStyles from "../course-contentModal/modal.module.scss";
import axios from "axios";

const readCurrentCourseContentId = () => {
    try {
        const raw = sessionStorage.getItem("current_course_content_id");
        if (!raw) return null;
        const n = Number(raw);
        return Number.isFinite(n) ? n : null;
    } catch {
        return null;
    }
};

const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';
//const QUIZ_API_DOMAIN = "https://dev.xlearnedu.com:8084/api";
const VITE_QUIZ_API_DOMAIN = import.meta.env.VITE_QUIZ_API_DOMAIN_NAME;
const PRIMARY = "#566FE8";
const LINE = "#A0AEC0";



const pad2 = (n) => String(Math.max(0, Number(n) || 0)).padStart(2, "0");
const clamp = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));

function DurationPicker({ value, onChange, disabled }) {
    const [h, m, s] = (value || "00:00:00").split(":").map((x) => Number(x) || 0);
    const commit = (hh, mm, ss) => onChange?.(`${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`);

    const inputStyle = {
        width: 48,
        textAlign: "center",
        border: "none",
        outline: "none",
        background: "transparent",
        color: disabled ? "#A0AEC0" : "#1F2937",
    };

    if (disabled) {
        return (
            <div
                className="rounded px-2 py-1 text-sm"
                style={{ border: `1px solid ${LINE}`, color: "#A0AEC0", width: 150 }}
                aria-disabled="true"
            >
                --:--:--
            </div>
        );
    }

    return (
        <div
            className="rounded px-2 py-1 text-sm flex items-center justify-between"
            style={{ border: `1px solid ${LINE}`, width: 150 }}
        >
            <input
                aria-label="Hours"
                type="number"
                min={0}
                max={99}
                value={pad2(h)}
                onChange={(e) => commit(clamp(e.target.value, 0, 99), m, s)}
                style={inputStyle}
            />
            <span>:</span>
            <input
                aria-label="Minutes"
                type="number"
                min={0}
                max={59}
                value={pad2(m)}
                onChange={(e) => commit(h, clamp(e.target.value, 0, 59), s)}
                style={inputStyle}
            />
            <span>:</span>
            <input
                aria-label="Seconds"
                type="number"
                min={0}
                max={59}
                value={pad2(s)}
                onChange={(e) => commit(h, m, clamp(e.target.value, 0, 59))}
                style={inputStyle}
            />
        </div>
    );
}

function hmsToMinutes(hms) {
    if (!hms) return 0;
    const [h = 0, m = 0, s = 0] = hms.split(":").map((x) => Number(x) || 0);
    return h * 60 + m + Math.floor(s / 60);
}

const QuizInitModal = ({ isOpen, onBack, onClose, courseId, onCreated }) => {
    const [title, setTitle] = React.useState("");
    const [desc, setDesc] = React.useState("");
    const [dueAt, setDueAt] = React.useState("");
    const [limitOn, setLimitOn] = React.useState(false);
    const [limitHMS, setLimitHMS] = React.useState("00:30:00");
    const [integrityOn, setIntegrityOn] = React.useState(false);
    const [submitting, setSubmitting] = React.useState(false);

    React.useEffect(() => {
        if (isOpen) {
            setTitle("");
            setLimitOn(false);
            setIntegrityOn(false);
            setDueAt((prev) => {
                if (prev) return prev;
                const d = new Date();
                const yyyy = d.getFullYear();
                const mm = String(d.getMonth() + 1).padStart(2, "0");
                const dd = String(d.getDate()).padStart(2, "0");
                return `${yyyy}-${mm}-${dd}T23:59`;
            });
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const verify = async () => {
        if (!title.trim()) {
            window.alert("Please enter the quiz title.");
            return;
        }

        const currentCourseContentId = readCurrentCourseContentId();

        const payload = {
            courseId: Number(courseId),
            ...(currentCourseContentId ? { courseContentId: currentCourseContentId } : {}),
            title: title.trim(),
            description: desc || "",
            attemptsAllowed: -1,
            gradingPolicy: "latest",
            publishState: "draft",
            ...(dueAt ? { dueAt: new Date(dueAt).toISOString() } : {}),
            ...(limitOn && hmsToMinutes(limitHMS) > 0
                ? { timeLimitMinutes: hmsToMinutes(limitHMS) }
                : {}),
            ...(integrityOn ? { checkIntegrity: true } : {}),
        };


        try {
            setSubmitting(true);

            const user = JSON.parse(localStorage.getItem("user") || "{}");

            const res = await axios.post(
                `${VITE_QUIZ_API_DOMAIN}/quiz/add`,
                //`https://dev.xlearnedu.com:8084/api/quiz/add`,
                payload,
                {
                    headers: {
                        "Content-Type": "application/json",
                        token: user?.accessToken || "",
                        "X-Timezone": getBrowserTimeZone(),
                    },
                }
            );

            const data = res?.data;
            const createdId = Number(
                data?.data?.id ?? data?.id ?? data?.data?.quizId ?? data?.quizId
            );
            if (!Number.isFinite(createdId)) {
                console.error("Create quiz response without numeric id:", data);
                window.alert("Create quiz failed: missing id in response.");
                return;
            }
            onCreated &&
                onCreated(createdId, {
                    title,
                    dueAt,
                    limitOn,
                    limitHMS,
                    integrityOn,
                    courseContentId: currentCourseContentId,
                });
        } catch (e) {
            console.error(e);
            window.alert("Create quiz failed. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className={modalStyles.modalBackdrop} onClick={onClose}>
            <div className={modalStyles.modalContent} onClick={(e) => e.stopPropagation()}>
                <div className={modalStyles.modalHeader} style={{ justifyContent: "flex-start", gap: 12 }}>
                    <button
                        type="button"
                        onClick={onBack}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100"
                        aria-label="Back"
                    >
                        ←
                    </button>
                    <h2>Exam / Quiz</h2>
                </div>

                <div className={modalStyles.modalBody}>
                    <input
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="Enter the name of the Quiz"
                        className="w-full text-2xl font-semibold outline-none bg-transparent mb-6"
                    />

                    <div className="flex items-center gap-4 mb-4">
                        <div className="flex items-center gap-2 min-w-[110px] text-gray-600 text-sm">
                            <img src="/icons/assignments/clock.png" alt="" className="w-4 h-4" />
                            <span>Due time</span>
                        </div>
                        <div>
                            <input
                                type="datetime-local"
                                value={dueAt}
                                onChange={(e) => setDueAt(e.target.value)}
                                className="text-sm border rounded px-2 py-1 text-gray-800 outline-none"
                                style={{ borderColor: LINE }}
                            />
                        </div>
                    </div>

                    {/* Time limit (duration) */}
                    <div className="flex items-center gap-3 mb-4">
                        <input
                            type="checkbox"
                            checked={limitOn}
                            onChange={(e) => {
                                const on = e.target.checked;
                                setLimitOn(on);
                                if (on && (!limitHMS || limitHMS === "00:00:00")) {
                                    setLimitHMS("00:30:00");
                                }
                            }}
                        />
                        <div className="min-w-[110px] text-gray-700">Time Limit</div>

                        <DurationPicker
                            disabled={!limitOn}
                            value={limitOn ? limitHMS : "00:00:00"}
                            onChange={setLimitHMS}
                        />
                    </div>

                    {/* Integrity */}
                    <div className="flex items-start gap-3 mb-6">
                        <input
                            type="checkbox"
                            checked={integrityOn}
                            onChange={(e) => setIntegrityOn(e.target.checked)}
                            className="mt-1"
                        />
                        <div className="min-w-[110px] text-gray-700">Check Integrity</div>
                        <p className="text-sm text-gray-500">
                            I affirm my commitment to academic integrity by certifying that I have neither sought nor received any
                            unauthorized assistance, directly or indirectly, in completing this quiz, and that all submitted answers
                            represent my own independent work.
                        </p>
                    </div>

                    <div className="border-t pt-4" style={{ borderColor: LINE }}>
                        <textarea
                            value={desc}
                            onChange={(e) => setDesc(e.target.value)}
                            placeholder="Write, press 'space' for AI, / for commands."
                            className="w-full min-h-[120px] outline-none"
                            style={{ border: `1px solid ${LINE}`, borderRadius: 8, padding: 12 }}
                        />
                    </div>
                </div>

                <div className={modalStyles.modalFooter}>
                    <button className={modalStyles.publishButtonDraft} onClick={onClose} disabled={submitting}>
                        Cancel
                    </button>
                    <button className={modalStyles.publishButton} onClick={verify} disabled={submitting}>
                        {submitting ? "Creating..." : "Create"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default QuizInitModal;
