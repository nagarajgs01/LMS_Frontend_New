import React, { useMemo, useRef, useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import axios from "axios";
import QuizAttachmentModal from "./QuizAttachmentModal";


const COLOR = { purple: "#566FE8", gray: "#CBD5E0", red: "#F56565", line: "#A0AEC0" };

const TYPES = { MCQ: "Multiple Choice", FREE: "Free Response" };
const TYPE_MCQ_SINGLE = "MCQ_SINGLE";
const TYPE_MCQ_MULTI = "MCQ_MULTI";
const TYPE_FREE = "FREE_RESPONSE";





const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles";
const getAuthHeaders = () => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    return {
        "Content-Type": "application/json",
        token: user?.accessToken || "",
        "X-Timezone": getBrowserTimeZone(),
    };
};

const PlusButton = ({ open, setOpen }) => {
    const [hover, setHover] = useState(false);
    const bg = open ? COLOR.red : hover ? COLOR.purple : COLOR.gray;
    return (
        <button
            type="button"
            onClick={() => setOpen(!open)}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            className="w-10 h-10 rounded-full text-2xl leading-none flex items-center justify-center shadow"
            style={{ background: bg, color: "#fff" }}
            aria-label={open ? "Close menu" : "Add"}
        >
            {open ? "✕" : "+"}
        </button>
    );
};

const TypeMenu = ({ onPick, onClose }) => {
    const ref = useRef(null);
    useEffect(() => {
        const h = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose(); };
        document.addEventListener("mousedown", h);
        return () => document.removeEventListener("mousedown", h);
    }, [onClose]);
    return (
        <div ref={ref} className="mt-2 bg-white rounded-lg shadow z-10 w-56" style={{ border: `1px solid ${COLOR.line}` }}>
            <button className="px-4 py-2 text-sm hover:bg-gray-100 w-full text-left" onClick={() => onPick(TYPES.FREE)}>Free Response</button>
            <button className="px-4 py-2 text-sm hover:bg-gray-100 w-full text-left" onClick={() => onPick(TYPES.MCQ)}>Multiple Choice</button>
        </div>
    );
};

const PointsControl = ({ value, onChange }) => {
    const inc = () => onChange((value || 0) + 1);
    const dec = () => onChange(Math.max(0, (value || 0) - 1));

    return (
        <div className="flex items-center gap-2 select-none">
            <span className="text-sm text-gray-700">Points</span>
            <div className="flex items-center gap-1">
                <input
                    type="number"
                    min={0}
                    value={value ?? 0}
                    onChange={(e) => onChange(Number(e.target.value || 0))}
                    className="w-12 text-center outline-none points-input"
                    style={{ borderBottom: `2px solid ${COLOR.line}` }}
                />
                <div className="flex flex-col">
                    <button
                        type="button"
                        onClick={inc}
                        className="leading-none text-sm"
                        style={{ color: COLOR.gray }}
                    >
                        ▲
                    </button>
                    <button
                        type="button"
                        onClick={dec}
                        className="leading-none text-sm"
                        style={{ color: COLOR.gray }}
                    >
                        ▼
                    </button>
                </div>
            </div>

            <style>{`
                .points-input::-webkit-outer-spin-button,
                .points-input::-webkit-inner-spin-button {
                    -webkit-appearance: none;
                    margin: 0;
                }
                .points-input[type="number"] {
                    -moz-appearance: textfield;
                }
            `}</style>
        </div>
    );
};


const QuestionTextBox = ({ value, onChange, placeholder, rightSlot }) => {
    const editorRef = React.useRef(null);
    useEffect(() => { if (editorRef.current) editorRef.current.innerHTML = value || ""; }, []);
    const run = (cmd, arg = null) => { editorRef.current?.focus(); document.execCommand(cmd, false, arg); };
    const ToolBtn = ({ label, onClick, title }) => (
        <button type="button" title={title} onMouseDown={(e) => e.preventDefault()} onClick={onClick} className="px-1" style={{ color: "#2D3748" }}>
            {label}
        </button>
    );
    return (
        <div style={{ border: `1px solid ${COLOR.line}` }} className="rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-3 py-2" style={{ borderBottom: `1px dashed ${COLOR.line}` }}>
                <div className="flex items-center gap-4 text-sm">
                    <ToolBtn label={<strong>B</strong>} title="Bold (Ctrl/⌘+B)" onClick={() => run("bold")} />
                    <ToolBtn label={<em>/</em>} title="Italic (Ctrl/⌘+I)" onClick={() => run("italic")} />
                    <ToolBtn label={"∑"} title="Insert sigma" onClick={() => run("insertText", " ∑ ")} />
                    <ToolBtn label={"T"} title="Increase font size" onClick={() => run("fontSize", "4")} />
                    <ToolBtn label={<u>U</u>} title="Underline (Ctrl/⌘+U)" onClick={() => run("underline")} />
                </div>
                {rightSlot}
            </div>

            <div
                ref={editorRef}
                contentEditable
                suppressContentEditableWarning
                role="textbox"
                aria-label="Question"
                className="w-full px-3 py-3 outline-none"
                style={{ minHeight: 44 }}
                onInput={(e) => onChange?.(e.currentTarget.innerHTML)}
                onKeyDown={(e) => {
                    if ((e.ctrlKey || e.metaKey) && ["b", "i", "u"].includes(e.key.toLowerCase())) {
                        e.preventDefault();
                        if (e.key.toLowerCase() === "b") run("bold");
                        if (e.key.toLowerCase() === "i") run("italic");
                        if (e.key.toLowerCase() === "u") run("underline");
                    }
                }}
                data-placeholder={placeholder}
            />
            <style>{`
        [contenteditable][data-placeholder]:empty:before {
          content: attr(data-placeholder);
          color: ${COLOR.gray};
        }
      `}</style>
        </div>
    );
};

const UploadButton = ({ onClick }) => (
    <button
        type="button"
        className="flex items-center gap-2 px-3 py-1 rounded text-sm transition-colors"
        style={{ background: "transparent", color: "#4A5568" }}
        onClick={onClick}
        onMouseEnter={(e) => (e.currentTarget.style.background = "#CBD5E0")}
        onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
    >
        <img src="/icons/add-content/directbox-send.png" alt="upload" className="w-4 h-4" />
        <span>Upload files</span>
    </button>
);


function buildQuestionPayload(q) {
    const stem = (q.title || "").trim();

    if (q.type === TYPES.MCQ) {
        const choices = (q.options || []).map((text, i) => ({
            label: String.fromCharCode(65 + i), // A / B / C / ...
            text: text || "",
        }));

        let indices = Array.isArray(q.correctIndices) ? q.correctIndices : [];
        if (!indices.length && typeof q.correctIndex === "number" && q.correctIndex >= 0) {
            indices = [q.correctIndex];
        }

        const correctLabels = indices
            .filter((i) => i >= 0 && i < choices.length)
            .map((i) => String.fromCharCode(65 + i));

        const type =
            correctLabels.length > 1 ? TYPE_MCQ_MULTI : TYPE_MCQ_SINGLE;

        const basePayload = {
            type,
            stem,
            choices,
            status: "draft",
        };

        if (correctLabels.length) {
            basePayload.answerKey = { correct: correctLabels };
        }

        return basePayload;
    }

    // Free response
    return {
        type: TYPE_FREE,
        stem,
        choices: null,
        status: "draft",
    };
}

const MCQEditor = ({ q, onChange, onDelete, onSaveOrUpdate, onUploadClick }) => {
    const update = (patch) => onChange({ ...q, ...patch });
    const normalizedCorrect = Array.isArray(q.correctIndices)
        ? q.correctIndices
        : typeof q.correctIndex === "number" && q.correctIndex >= 0
            ? [q.correctIndex]
            : [];

    const isCorrect = (i) => normalizedCorrect.includes(i);

    const toggleCorrect = (i) => {
        let arr = [...normalizedCorrect];
        if (arr.includes(i)) {
            arr = arr.filter((x) => x !== i);
        } else {
            arr.push(i);
        }
        update({
            correctIndices: arr,
            correctIndex: arr.length === 1 ? arr[0] : -1,
        });
    };

    const setOpt = (i, v) => {
        const o = [...(q.options || [])];
        o[i] = v;
        update({ options: o });
    };

    const delOpt = (i) => {
        const o = (q.options || []).filter((_, idx) => idx !== i);
        const newCorrect = normalizedCorrect
            .filter((idx) => idx !== i)
            .map((idx) => (idx > i ? idx - 1 : idx));
        update({
            options: o,
            correctIndices: newCorrect,
            correctIndex: newCorrect.length === 1 ? newCorrect[0] : -1,
        });
    };

    const addOpt = () => update({ options: [...(q.options || []), ""] });

    const isMulti = normalizedCorrect.length > 1;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">
                    {isMulti && <span className="text-red-500 mr-1">*</span>}
                    Questions {q.index + 1}
                </div>
                <div className="flex items-center gap-4">
                    <PointsControl value={q.points} onChange={(v) => update({ points: v })} />
                    <button
                        type="button"
                        onClick={onSaveOrUpdate}
                        className="px-3 py-1 rounded text-white"
                        style={{ background: COLOR.purple }}
                    >
                        {q._saved ? "Update" : "Save"}
                    </button>
                    <button
                        type="button"
                        onClick={onDelete}
                        className="flex items-center gap-1"
                        style={{ color: COLOR.red }}
                    >
                        <span>Delete</span>
                        <img src="/icons/add-content/trash.png" alt="delete" className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <QuestionTextBox
                key={q.id}
                value={q.title}
                onChange={(v) => update({ title: v })}
                placeholder="What is today?"
                rightSlot={<UploadButton onClick={onUploadClick} />}
            />

            <div className="space-y-2">
                {(q.options || []).map((opt, i) => (
                    <div key={i} className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={isCorrect(i)}
                            onChange={() => toggleCorrect(i)}
                        />
                        <input
                            className="flex-1 px-3 py-2 rounded outline-none"
                            style={{ border: `1px solid ${COLOR.line}` }}
                            placeholder={`Option ${String.fromCharCode(65 + i)}`}
                            value={opt}
                            onChange={(e) => setOpt(i, e.target.value)}
                        />
                        <button
                            className="w-8 h-8 rounded-full text-sm hover:bg-red-50"
                            style={{ color: COLOR.red }}
                            onClick={() => delOpt(i)}
                            title="Remove option"
                        >
                            ✕
                        </button>
                    </div>
                ))}
                <button
                    className="text-sm"
                    style={{ color: COLOR.purple }}
                    onClick={addOpt}
                >
                    + Answer
                </button>
            </div>
        </div>
    );
};



const FreeEditor = ({ q, onChange, onDelete, onSaveOrUpdate, onUploadClick }) => {
    const update = (patch) => onChange({ ...q, ...patch });
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div className="text-sm text-gray-700">Questions {q.index + 1}</div>
                <div className="flex items-center gap-4">
                    <PointsControl value={q.points} onChange={(v) => update({ points: v })} />
                    <button
                        type="button"
                        onClick={onSaveOrUpdate}
                        className="px-3 py-1 rounded text-white"
                        style={{ background: COLOR.purple }}
                    >
                        {q._saved ? "Update" : "Save"}
                    </button>
                    <button type="button" onClick={onDelete} className="flex items-center gap-1" style={{ color: COLOR.red }}>
                        <span>Delete</span>
                        <img src="/icons/add-content/trash.png" alt="delete" className="w-4 h-4" />
                    </button>
                </div>
            </div>

            <QuestionTextBox
                key={q.id}
                value={q.title}
                onChange={(v) => update({ title: v })}
                placeholder="What is today?"
                rightSlot={<UploadButton onClick={onUploadClick} />}
            />

            <textarea
                className="w-full rounded px-3 py-2 outline-none"
                style={{ border: `1px solid ${COLOR.line}` }}
                placeholder="Comment..."
                value={q.comment || ""}
                onChange={(e) => update({ comment: e.target.value })}
            />
        </div>
    );
};

const ManualCreateQuiz = () => {
    const navigate = useNavigate();
    const { courseId } = useParams();
    const location = useLocation();

    const [title, setTitle] = useState("");
    const [showInstruction, setShowInstruction] = useState(false);

    // questions: { id(local), index, type, title, points, options?, correctIndex?, comment?, _saved?, questionId?, quizItemId? }
    const [questions, setQuestions] = useState([]);
    const [activeIndex, setActiveIndex] = useState(-1);
    const [menuOpen, setMenuOpen] = useState(false);

    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [uploadIndex, setUploadIndex] = useState(null);

    function readQuizIdStrict() {
        const s1 = (() => {
            try { return JSON.parse(sessionStorage.getItem('quiz_prefill') || 'null')?.quizId; }
            catch { return null; }
        })();
        const s2 = sessionStorage.getItem('current_quiz_id');
        const cands = [s1, s2].filter((v) => v !== undefined && v !== null);
        for (const c of cands) {
            const str = String(c).trim();
            if (/^\d+$/.test(str)) return Number(str);
        }
        return null;
    }

    const quizId = React.useMemo(() => {
        const fromState =
            (Number.isFinite(location?.state?.quizId) ? Number(location?.state?.quizId) : null) ||
            (Number.isFinite(location?.state?.prefill?.quizId) ? Number(location?.state?.prefill?.quizId) : null);
        const strict = readQuizIdStrict();
        const id = fromState ?? strict;
        if (Number.isFinite(id)) sessionStorage.setItem('current_quiz_id', String(id));
        return Number.isFinite(id) ? id : null;
    }, [location?.state?.quizId, location?.state?.prefill?.quizId]);

    useEffect(() => {
        if (!quizId) return;

        const fetchQuizDetail = async () => {
            try {
                const quizRes = await axios.get(
                    `${API_DOMAIN}/quiz/selectById/${quizId}`,
                    { headers: getAuthHeaders() }
                );

                const quizData = quizRes?.data?.data;
                if (quizData) {
                    if (quizData.title) setTitle(quizData.title);
                    if (typeof quizData.checkIntegrity === "boolean") {
                        setShowInstruction(quizData.checkIntegrity);
                    }
                }

                const itemsRes = await axios.get(
                    `${API_DOMAIN}/quizItem/selectByQuizId/${quizId}`,
                    { headers: getAuthHeaders() }
                );

                const rawItems = itemsRes?.data?.data || [];

                const mapped = rawItems
                    .slice()
                    .sort((a, b) => (a.orderIndex ?? 0) - (b.orderIndex ?? 0))
                    .map((it, idx) => {
                        let snap = {};
                        try {
                            snap =
                                typeof it.questionSnapshot === "string"
                                    ? JSON.parse(it.questionSnapshot)
                                    : it.questionSnapshot || {};
                        } catch {
                            snap = {};
                        }

                        const base = {
                            id: Date.now() + idx,
                            index: idx,
                            title: snap.stem || "",
                            points: Number(it.points ?? 10),
                            _saved: true,
                            questionId: it.questionId,
                            quizItemId: it.id,
                            attachments: [],//waiting for api
                        };

                        if (snap.type === TYPE_FREE) {
                            // Free Response
                            return {
                                ...base,
                                type: TYPES.FREE,
                                comment: "",
                            };
                        }

                        if (
                            snap.type === TYPE_MCQ_SINGLE ||
                            snap.type === TYPE_MCQ_MULTI
                        ) {
                            const options = (snap.choices || []).map(
                                (c) => c.text || ""
                            );
                            const correctLabels =
                                snap.answerKey?.correct || [];

                            const correctIndices = (correctLabels || [])
                                .map((lbl) =>
                                    typeof lbl === "string"
                                        ? lbl.charCodeAt(0) - 65
                                        : -1
                                )
                                .filter(
                                    (i) =>
                                        i >= 0 && i < options.length
                                );

                            return {
                                ...base,
                                type: TYPES.MCQ,
                                options,
                                correctIndices,
                                correctIndex:
                                    correctIndices.length === 1
                                        ? correctIndices[0]
                                        : -1,
                            };
                        }

                        return {
                            ...base,
                            type: TYPES.FREE,
                            comment: "",
                        };
                    });

                setQuestions(mapped);
                setActiveIndex(mapped.length ? 0 : -1);
            } catch (e) {
                console.error("load quiz detail failed:", e);
            }
        };

        fetchQuizDetail();
    }, [quizId]);


    useEffect(() => {
        const fromState = location?.state?.prefill;
        const fromStore = (() => {
            try { return JSON.parse(sessionStorage.getItem("quiz_prefill") || "null"); }
            catch { return null; }
        })();
        const prefill = fromState || fromStore;
        if (prefill) {
            if (prefill.title) setTitle(prefill.title);
            if (typeof prefill.checkIntegrity === "boolean") setShowInstruction(prefill.checkIntegrity);
        }
    }, [location?.key]);

    const total = useMemo(() => questions.reduce((s, q) => s + (Number(q.points) || 0), 0), [questions]);

    const addByType = (type) => {
        const idx = questions.length;
        const base = { id: Date.now(), index: idx, type, title: "", points: 10, _saved: false };
        const nq =
            type === TYPES.MCQ
                ? { ...base, options: ["", ""], correctIndex: -1 }
                : { ...base, comment: "" };
        setQuestions((prev) => [...prev, nq]);
        setActiveIndex(idx);
        setMenuOpen(false);
    };

    const updateActive = (nextQ) => {
        setQuestions((prev) => {
            const next = [...prev];
            next[activeIndex] = nextQ;
            return next;
        });
    };

    const removeActive = async () => {
        if (activeIndex < 0) return;
        const q = questions[activeIndex];

        try {
            if (q._saved && q.questionId) {
                await axios.delete(`${API_DOMAIN}/question/delete/${q.questionId}`, { headers: getAuthHeaders() });
            }
            if (q._saved && q.quizItemId) {
                await axios.delete(`${API_DOMAIN}/quizItem/delete/${q.quizItemId}`, { headers: getAuthHeaders() });
            }
        } catch (e) {
            console.warn("Delete remote failed:", e);
        }

        setQuestions((prev) => {
            const next = prev.filter((_, i) => i !== activeIndex).map((it, i) => ({ ...it, index: i }));
            return next;
        });
        setActiveIndex((idx) => {
            const nextLen = questions.length - 1;
            return nextLen ? Math.min(idx, nextLen - 1) : -1;
        });
    };

    const saveOrUpdateActive = async () => {
        if (activeIndex < 0) return;
        if (!Number.isFinite(quizId)) {
            console.warn("quizId missing. sources:", {
                stateQuizId: location?.state?.quizId,
                statePrefillQuizId: location?.state?.prefill?.quizId,
                strictFromSS: readQuizIdStrict(),
                rawPrefill: sessionStorage.getItem("quiz_prefill"),
                rawCurrent: sessionStorage.getItem("current_quiz_id"),
            });
            window.alert("Missing quiz id. Please create the quiz first.");
            return;
        }

        const q = questions[activeIndex];
        const basePayload = buildQuestionPayload(q);  // { type, stem, choices, answerKey?, status }

        const headers = getAuthHeaders();
        const nowIso = new Date().toISOString();

        try {
            if (!q._saved) {
                // 1) /question/add
                const resQ = await axios.post(`${API_DOMAIN}/question/add`, basePayload, {
                    headers,
                });
                const newQuestionId =
                    resQ?.data?.id ||
                    resQ?.data?.data?.questionId ||
                    resQ?.data?.data?.id ||
                    null;

                if (!newQuestionId) throw new Error("No questionId returned");

                const snapshot = JSON.stringify({
                    id: newQuestionId,
                    ...basePayload,
                });

                // 2) /quizItem/addQuestion
                const resItem = await axios.post(
                    `${API_DOMAIN}/quizItem/addQuestion`,
                    {
                        quizId: Number(quizId),
                        questionId: Number(newQuestionId),
                        points: Number(q.points || 0),
                        orderIndex: Number(q.index),
                        questionSnapshot: snapshot,
                    },
                    { headers }
                );

                const newQuizItemId =
                    resItem?.data?.id || resItem?.data?.data?.id || null;

                updateActive({
                    ...q,
                    _saved: true,
                    questionId: newQuestionId,
                    quizItemId: newQuizItemId,
                });
                window.alert("Question saved.");
                return;
            }

            if (!q.questionId || !q.quizItemId) {
                console.warn("Saved question missing ids:", q);
                window.alert("Cannot update this question: missing id.");
                return;
            }

            await axios.put(
                `${API_DOMAIN}/question/update`,
                {
                    id: q.questionId,
                    ...basePayload,
                    updatedAt: nowIso,
                },
                { headers }
            );

            const snapshot = JSON.stringify({
                id: q.questionId,
                ...basePayload,
            });

            await axios.put(
                `${API_DOMAIN}/quizItem/update`,
                {
                    id: q.quizItemId,
                    quizId: Number(quizId),
                    questionId: q.questionId,
                    points: Number(q.points || 0),
                    orderIndex: Number(q.index),
                    questionSnapshot: snapshot,
                    updatedAt: nowIso,
                },
                { headers }
            );

            updateActive({
                ...q,
                _saved: true,
            });

            window.alert("Question updated.");
        } catch (e) {
            console.error("Save/Update failed:", e);
            window.alert("Save/Update question failed. Please try again.");
        }
    };


    // 发布 quiz
    const publishQuiz = async () => {
        if (!quizId) {
            window.alert("Missing quiz id. Please create the quiz first.");
            return;
        }
        try {
            await axios.put(
                `${API_DOMAIN}/quiz/update`,
                { id: Number(quizId), publishState: "publish" },
                { headers: getAuthHeaders() }
            );
            navigate(`/course/${courseId}`);
        } catch (e) {
            console.error(e);
            window.alert("Publish failed. Please try again.");
        }
    };


    return (
        <div className="p-8">
            <div className="flex items-center justify-between mb-4">
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-gray-100"
                >
                    ←
                </button>
                <div className="flex items-center gap-2 ml-auto">
                    <button
                        className="px-4 py-2 rounded-md text-white"
                        style={{ background: COLOR.red }}
                        onClick={() => navigate(`/course/${courseId}/quiz/${quizId}/submissions`)}
                    >
                        View Submission
                    </button>
                    <button
                        className="px-4 py-2 rounded-md text-white"
                        style={{ background: COLOR.purple }}
                        onClick={publishQuiz}
                    >
                        Publish
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-6">
                <div className="bg-white rounded-2xl p-6 shadow-sm" style={{ border: `1px solid ${COLOR.line}` }}>
                    {activeIndex < 0 ? (
                        <>
                            <div className="text-xl font-semibold text-gray-700 mb-1">Add a question you created</div>
                            <div className="flex justify-center">
                                <div className="relative flex flex-col items-center">
                                    <PlusButton open={menuOpen} setOpen={setMenuOpen} />
                                    {menuOpen && (
                                        <div className="absolute top-12">
                                            <TypeMenu onPick={addByType} onClose={() => setMenuOpen(false)} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    ) : (
                        <>
                            {questions[activeIndex].type === TYPES.MCQ ? (
                                <MCQEditor
                                    q={questions[activeIndex]}
                                    onChange={updateActive}
                                    onDelete={removeActive}
                                    onSaveOrUpdate={saveOrUpdateActive}
                                    onUploadClick={() => {
                                        setUploadIndex(activeIndex);
                                        setIsUploadOpen(true);
                                    }}
                                />
                            ) : (
                                <FreeEditor
                                    q={questions[activeIndex]}
                                    onChange={updateActive}
                                    onDelete={removeActive}
                                    onSaveOrUpdate={saveOrUpdateActive}
                                    onUploadClick={() => {
                                        setUploadIndex(activeIndex);
                                        setIsUploadOpen(true);
                                    }}
                                />
                            )}

                            <div className="flex justify-center mt-6">
                                <div className="relative flex flex-col items-center">
                                    <PlusButton open={menuOpen} setOpen={setMenuOpen} />
                                    {menuOpen && (
                                        <div className="absolute top-12">
                                            <TypeMenu onPick={addByType} onClose={() => setMenuOpen(false)} />
                                        </div>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </div>

                <aside className="bg-white rounded-2xl p-4 shadow-sm h-fit relative" style={{ border: `1px solid ${COLOR.line}` }}>
                    <div className="absolute right-4 top-4 text-right">
                        <span style={{ color: COLOR.purple, fontWeight: 700 }}>{total}</span>
                        <span className="text-gray-500"> / {total} pts</span>
                    </div>

                    <input
                        aria-label="Quiz title"
                        className="w-full font-semibold outline-none bg-transparent"
                        style={{ fontSize: 22, color: title ? "#111827" : COLOR.gray }}
                        placeholder="Enter the name of the Quiz"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                    />

                    <label className="flex items-start gap-2 text-sm text-gray-600 mt-2">
                        <input
                            type="checkbox"
                            checked={showInstruction}
                            onChange={(e) => setShowInstruction(e.target.checked)}
                        />
                        <span>
                            The instruction of a quiz is optional. There will be one interaction with students,
                            which confirms academic integrity signature.
                        </span>
                    </label>

                    <div className="mt-3" style={{ borderTop: `1px solid ${COLOR.line}` }} />

                    <div className="mt-3 space-y-2">
                        {questions.length === 0 && (
                            <div className="text-sm text-gray-400">No questions yet</div>
                        )}
                        {questions.map((q, i) => {
                            const multi =
                                q.type === TYPES.MCQ &&
                                Array.isArray(q.correctIndices) &&
                                q.correctIndices.length > 1;

                            return (
                                <div
                                    key={q.id}
                                    className="flex items-center justify-between rounded px-3 py-2 text-sm cursor-pointer hover:bg-gray-50"
                                    style={{
                                        border: `1px solid ${COLOR.line}`,
                                        background: q._saved ? "#FFFFFF" : COLOR.red,
                                        color: q._saved ? "#111827" : "white",
                                    }}
                                    onClick={() => setActiveIndex(i)}
                                >
                                    <div>
                                        {multi && <span className="text-red-500 mr-1">*</span>}
                                        Questions {i + 1}
                                    </div>
                                    <div className="flex items-center gap-1">
                                        <span>Points</span>
                                        <span
                                            style={{
                                                color: q._saved ? COLOR.purple : "white",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {q.points || 0}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}

                    </div>

                    <div className="mt-3 pt-3 text-right" style={{ borderTop: `1px solid ${COLOR.line}` }}>
                        <span className="text-gray-600 mr-1">Total</span>
                        <span style={{ color: COLOR.purple, fontWeight: 700 }}>{total}</span>
                        <span className="text-gray-500"> pts</span>
                    </div>
                </aside>
            </div>
            <QuizAttachmentModal
                isOpen={isUploadOpen}
                onClose={() => setIsUploadOpen(false)}
                initialFiles={uploadIndex != null ? (questions[uploadIndex]?.attachments || []) : []}
                onSave={(files) => {
                    if (uploadIndex == null) return;
                    setQuestions((prev) => {
                        const next = [...prev];
                        next[uploadIndex] = {
                            ...next[uploadIndex],
                            attachments: files,
                        };
                        return next;
                    });
                }}
            />

        </div>
    );
};

export default ManualCreateQuiz;
