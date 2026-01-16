import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../../contexts/AuthContext";

const VITE_QUIZ_API_DOMAIN = import.meta.env.VITE_QUIZ_API_DOMAIN_NAME;

const COLOR = {
    primary: "#566FE8",
    bg: "#F7FAFC",
    text: "#1A202C",
    subtext: "#718096",
    line: "#E2E8F0",
    header: "#EDF2F7",
};

function safeJson(x) {
    try {
        if (!x) return {};
        if (typeof x === "string") return JSON.parse(x);
        return x;
    } catch {
        return {};
    }
}

export default function QuizGradingPage() {
    const { courseId, quizId } = useParams();
    const [sp] = useSearchParams();
    const studentId = sp.get("studentId"); // from submissions page
    const navigate = useNavigate();
    const { user } = useAuth();

    // base data
    const [quiz, setQuiz] = useState(null);
    const [quizItems, setQuizItems] = useState([]);
    const [attempt, setAttempt] = useState(null); // latest attempt object
    const [attemptItems, setAttemptItems] = useState([]); // rows from /attemptItem/selectAll

    const [loading, setLoading] = useState(true);
    const [err, setErr] = useState("");

    // UI refs
    const questionRefs = useRef({});

    // UI states
    const [commentMode, setCommentMode] = useState(false);
    const [activeCommentQid, setActiveCommentQid] = useState(null);

    const [activeScoreQid, setActiveScoreQid] = useState(null);
    const [scoreDraft, setScoreDraft] = useState("");

    const [saving, setSaving] = useState(false);
    const [publishing, setPublishing] = useState(false);

    const [commentsByItemId, setCommentsByItemId] = useState({}); // { [quizItemId]: "comment text" }
    const [commentDraftByItemId, setCommentDraftByItemId] = useState({}); // { [quizItemId]: "draft" }

    // comment icon cursor
    const commentCursor = 'url("/icons/quiz/comment.png") 6 26, auto';

    const isPublished = attempt?.finalScore != null;


    // 1) load quiz + quiz items + latest attempt + attempt items
    useEffect(() => {
        if (!user?.accessToken || !quizId || !studentId) return;

        let cancelled = false;

        (async () => {
            setLoading(true);
            setErr("");

            try {
                const token = user.accessToken;

                const [qRes, qiRes, aRes] = await Promise.all([
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quiz/selectById/${quizId}`, {
                        headers: { token },
                    }),
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quizItem/selectByQuizId/${quizId}`, {
                        headers: { token },
                    }),
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quizAttempt/latest`, {
                        headers: { token },
                        params: { quizId: Number(quizId), studentId: Number(studentId) },
                    }),
                ]);

                const q = qRes.data?.data || null;
                const items = Array.isArray(qiRes.data?.data) ? qiRes.data.data : [];
                const latestAttempt = aRes.data?.data || null;

                if (!latestAttempt) {
                    throw new Error("No attempt found for this student.");
                }

                // pull attemptItem
                const aiRes = await axios.get(`${VITE_QUIZ_API_DOMAIN}/attemptItem/selectAll`, {
                    headers: { token },
                    params: { attemptId: latestAttempt.id },
                });

                const aiList = Array.isArray(aiRes.data?.data) ? aiRes.data.data : [];

                if (cancelled) return;

                setQuiz(q);
                setQuizItems(items);
                setAttempt(latestAttempt);
                setAttemptItems(aiList);

                const initComments = {};
                for (const ai of aiList) {
                    const qid = Number(ai.quizItemId);
                    if (!Number.isFinite(qid)) continue;
                    const c = (ai.comment ?? "").trim();
                    if (c) initComments[qid] = c;
                }
                setCommentsByItemId(initComments);
            } catch (e) {
                console.error(e);
                if (!cancelled) setErr(e?.message || "Failed to load grading data.");
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [quizId, studentId, user?.accessToken]);

    // 2) normalize quiz items (parse questionSnapshot)
    const parsedQuizItems = useMemo(() => {
        return (quizItems || []).map((it) => {
            const snap = safeJson(it.questionSnapshot);
            return { ...it, snapshot: snap };
        });
    }, [quizItems]);

    // 3) attemptItem map by quizItemId
    const attemptItemByQuizItemId = useMemo(() => {
        const m = new Map();
        for (const ai of attemptItems || []) {
            m.set(Number(ai.quizItemId), ai);
        }
        return m;
    }, [attemptItems]);

    const totalScore = useMemo(() => {
        let sum = 0;
        for (const it of parsedQuizItems) {
            const ai = attemptItemByQuizItemId.get(Number(it.id));
            const v = ai?.manualScore ?? ai?.finalScore ?? ai?.autoScore ?? 0;
            sum += Number(v) || 0;
        }
        return sum;
    }, [parsedQuizItems, attemptItemByQuizItemId]);

    const maxScore = useMemo(() => {
        let sum = 0;
        for (const it of parsedQuizItems) {
            const snap = it.snapshot || {};
            const p = it.points ?? snap.points ?? 0;
            sum += Number(p) || 0;
        }
        return sum;
    }, [parsedQuizItems]);

    async function refreshAttemptItems() {
        if (!user?.accessToken || !attempt?.id) return;
        const token = user.accessToken;

        const aiRes = await axios.get(`${VITE_QUIZ_API_DOMAIN}/attemptItem/selectAll`, {
            headers: { token },
            params: { attemptId: attempt.id },
        });

        const aiList = Array.isArray(aiRes.data?.data) ? aiRes.data.data : [];
        setAttemptItems(aiList);

        const nextComments = {};
        for (const ai of aiList) {
            const qid = Number(ai.quizItemId);
            if (!Number.isFinite(qid)) continue;
            const c = (ai.comment ?? "").trim();
            if (c) nextComments[qid] = c;
        }
        setCommentsByItemId(nextComments);
    }

    // 5) update attemptItem (score/comment)
    async function updateAttemptItem(aiId, payloadPatch) {
        if (!user?.accessToken) return;
        const token = user.accessToken;

        setSaving(true);
        try {
            const body = {
                id: aiId,
                needsGrading: true,
                ...payloadPatch,
            };

            await axios.put(`${VITE_QUIZ_API_DOMAIN}/attemptItem/update`, body, {
                headers: { token },
            });

            // refresh attemptItems + sidebar comment
            await refreshAttemptItems();

            if (attempt?.id) {
                await axios.post(
                    `${VITE_QUIZ_API_DOMAIN}/quizAttempt/updateGradebyId/${attempt.id}`,
                    { finalScore: totalScore },
                    { headers: { token } }
                );
            }
        } catch (e) {
            console.error(e);
            alert("Save failed.");
        } finally {
            setSaving(false);
        }
    }

    // 6) comment: click question when comment mode ON
    function handleQuestionClickForComment(quizItemId) {
        if (!commentMode) return;

        setActiveCommentQid(quizItemId);

        const ai = attemptItemByQuizItemId.get(Number(quizItemId));
        const saved = commentsByItemId[quizItemId] ?? "";
        const draft = commentDraftByItemId[quizItemId];

        setCommentDraftByItemId((prev) => ({
            ...prev,
            [quizItemId]: draft ?? saved ?? (ai?.comment ?? ""),
        }));
    }

    // 7) scoring
    function openScoring(quizItemId) {
        setActiveScoreQid(quizItemId);

        const ai = attemptItemByQuizItemId.get(Number(quizItemId));
        const cur = ai?.manualScore ?? ai?.finalScore ?? "";
        setScoreDraft(cur === 0 ? "0" : String(cur || ""));
    }

    async function commitScore(quizItemId) {
        const ai = attemptItemByQuizItemId.get(Number(quizItemId));
        if (!ai?.id) return;

        const n = Number(scoreDraft);
        if (!Number.isFinite(n)) {
            alert("Score must be a number.");
            return;
        }

        await updateAttemptItem(ai.id, {
            manualScore: n,
            finalScore: n,
            comment: ai.comment ?? "",
        });

        setActiveScoreQid(null);
        setScoreDraft("");
    }

    async function commitComment(quizItemId) {
        const ai = attemptItemByQuizItemId.get(Number(quizItemId));
        if (!ai?.id) return;

        const text = String(commentDraftByItemId[quizItemId] ?? "").trim();

        setCommentsByItemId((prev) => ({ ...prev, [quizItemId]: text }));

        await updateAttemptItem(ai.id, {
            comment: text,
            manualScore: ai.manualScore ?? ai.finalScore ?? ai.autoScore ?? 0,
            finalScore: ai.manualScore ?? ai.finalScore ?? ai.autoScore ?? 0,
        });

        // exit comment mode
        setActiveCommentQid(null);
        setCommentMode(false);
    }

    // 8) publish
    async function handlePublish() {
        if (!user?.accessToken || !attempt?.id) return;
        const token = user.accessToken;

        setPublishing(true);
        try {
            await axios.post(
                `${VITE_QUIZ_API_DOMAIN}/quizAttempt/updateGradebyId/${attempt.id}`,
                { finalScore: totalScore },
                { headers: { token } }
            );

            navigate(`/course/${courseId}/quiz/${quizId}/submissions`);
        } catch (e) {
            console.error(e);
            alert("Publish failed.");
        } finally {
            setPublishing(false);
        }
    }


    if (loading) return <div className="p-8">Loading...</div>;
    if (err) return <div className="p-8 text-red-600">{err}</div>;
    if (!quiz) return <div className="p-8">Quiz not found.</div>;

    return (
        <div className="w-full min-h-screen flex flex-col" style={{ background: COLOR.bg }}>
            {/* top header */}
            <div
                className="w-full flex items-center justify-between px-8 py-4 border-b bg-white"
                style={{ borderColor: COLOR.line }}
            >
                <button
                    onClick={() => navigate(-1)}
                    className="px-3 py-2 rounded-xl hover:bg-gray-50"
                    style={{ border: `1px solid ${COLOR.line}` }}
                >
                    ← Back
                </button>

                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => {
                            setCommentMode((v) => !v);
                            setActiveCommentQid(null);
                        }}
                        className="px-6 py-2 rounded-xl border border-gray-200 bg-white font-semibold"
                        style={{
                            borderColor: COLOR.line,
                            color: commentMode ? COLOR.primary : COLOR.text,
                            background: commentMode ? "#EEF2FF" : "white",
                        }}
                    >
                        Comments
                    </button>

                    <button
                        onClick={handlePublish}
                        disabled={publishing}
                        className="px-5 py-2 rounded-xl text-sm font-semibold text-white disabled:opacity-60"
                        style={{
                            background: isPublished ? "#F56565" : COLOR.primary,
                        }}
                    >
                        {publishing
                            ? isPublished
                                ? "Republishing..."
                                : "Publishing..."
                            : isPublished
                                ? "Republish"
                                : "Publish"}
                    </button>

                </div>
            </div>

            {/* main */}
            <div className="flex-1 flex px-12 py-8 gap-6">
                {/* center questions */}
                <div className="flex-1 flex justify-center">
                    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-sm border flex flex-col" style={{ borderColor: COLOR.line }}>
                        <div
                            className="px-8 py-4 border-b flex items-center justify-between text-sm"
                            style={{ borderColor: COLOR.line, color: COLOR.subtext }}
                        >
                            <span className="font-semibold" style={{ color: COLOR.text }}>
                                {quiz.title || "Quiz"}
                            </span>
                            <span>{saving ? "Saving..." : " "}</span>
                        </div>

                        <div
                            className="flex-1 overflow-y-auto px-8 py-6 space-y-10"
                            style={{ cursor: commentMode ? commentCursor : "auto" }}
                        >
                            {parsedQuizItems.map((it, idx) => {
                                const q = it.snapshot || {};
                                const qType = q.type;

                                const ai = attemptItemByQuizItemId.get(Number(it.id)) || null;
                                const answer = safeJson(ai?.answerPayload);

                                const points = it.points ?? q.points ?? 0;
                                const awarded = ai?.manualScore ?? ai?.finalScore ?? ai?.autoScore ?? 0;

                                const showCommentBox = activeCommentQid === it.id;
                                const draft = commentDraftByItemId[it.id] ?? "";

                                return (
                                    <div
                                        key={it.id}
                                        ref={(el) => (questionRefs.current[it.id] = el)}
                                        className="pb-8 border-b last:border-b-0"
                                        style={{ borderColor: COLOR.line }}
                                        onClick={() => handleQuestionClickForComment(it.id)}
                                    >
                                        {/* header row */}
                                        <div className="flex items-center justify-between mb-3">
                                            <div className="text-sm font-semibold" style={{ color: COLOR.text }}>
                                                Question {idx + 1}
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        openScoring(it.id);
                                                    }}
                                                    className="px-3 py-2 rounded-xl text-sm font-semibold"
                                                    style={{ border: `1px solid ${COLOR.line}`, color: COLOR.text, background: "white" }}
                                                >
                                                    Scoring
                                                </button>

                                                <div className="text-sm" style={{ color: COLOR.subtext }}>
                                                    <span className="mr-2">Points</span>
                                                    <span className="font-semibold" style={{ color: COLOR.primary }}>
                                                        {awarded}
                                                    </span>
                                                    <span className="mx-1">/</span>
                                                    <span className="font-semibold" style={{ color: COLOR.text }}>
                                                        {points}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* question stem */}
                                        <div className="text-base mb-4" style={{ color: COLOR.text }}>
                                            {q.stem || "No question text"}
                                        </div>

                                        {/* student answer */}
                                        {qType === "FREE_RESPONSE" && (
                                            <div
                                                className="rounded-xl p-3 text-sm"
                                                style={{ border: `1px solid ${COLOR.line}`, background: "#FAFBFF", color: COLOR.text }}
                                            >
                                                {answer?.text || <span style={{ color: COLOR.subtext }}>(No answer)</span>}
                                            </div>
                                        )}

                                        {(qType === "MCQ_SINGLE" || qType === "MCQ_MULTI") && (
                                            <div className="space-y-2">
                                                {(q.choices || []).map((c) => {
                                                    const selected =
                                                        qType === "MCQ_MULTI"
                                                            ? new Set(answer?.selected || []).has(c.label)
                                                            : answer?.selected === c.label;

                                                    return (
                                                        <div
                                                            key={c.label}
                                                            className="flex items-center gap-3 px-3 py-2 rounded-xl"
                                                            style={{ border: `1px solid ${COLOR.line}`, background: selected ? "#EEF2FF" : "white" }}
                                                        >
                                                            <div
                                                                className="w-4 h-4 rounded-full"
                                                                style={{
                                                                    border: `2px solid ${selected ? COLOR.primary : "#CBD5E0"}`,
                                                                    background: selected ? COLOR.primary : "transparent",
                                                                }}
                                                            />
                                                            <div className="text-sm" style={{ color: COLOR.text }}>
                                                                {c.text}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        )}

                                        {/* scoring input */}
                                        {activeScoreQid === it.id && (
                                            <div className="mt-4 flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                                                <input
                                                    value={scoreDraft}
                                                    onChange={(e) => setScoreDraft(e.target.value)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") commitScore(it.id);
                                                        if (e.key === "Escape") setActiveScoreQid(null);
                                                    }}
                                                    placeholder="Enter score"
                                                    className="h-10 px-3 rounded-xl outline-none"
                                                    style={{ border: `1px solid ${COLOR.line}`, width: 160 }}
                                                    autoFocus
                                                />
                                                <button
                                                    className="h-10 px-4 rounded-xl text-white font-semibold"
                                                    style={{ background: COLOR.primary }}
                                                    onClick={() => commitScore(it.id)}
                                                >
                                                    Save
                                                </button>
                                                <button
                                                    className="h-10 px-4 rounded-xl font-semibold"
                                                    style={{ border: `1px solid ${COLOR.line}`, color: COLOR.text, background: "white" }}
                                                    onClick={() => setActiveScoreQid(null)}
                                                >
                                                    Cancel
                                                </button>
                                            </div>
                                        )}

                                        {/* comment input (only when comment mode + clicked this question) */}
                                        {showCommentBox && (
                                            <div className="mt-4" onClick={(e) => e.stopPropagation()}>
                                                <div className="text-sm font-semibold mb-2" style={{ color: COLOR.text }}>
                                                    Comment
                                                </div>
                                                <input
                                                    value={draft}
                                                    onChange={(e) => {
                                                        const v = e.target.value;
                                                        setCommentDraftByItemId((prev) => ({ ...prev, [it.id]: v }));
                                                    }}
                                                    onKeyDown={(e) => {
                                                        if (e.key === "Enter") commitComment(it.id);
                                                        if (e.key === "Escape") {
                                                            setActiveCommentQid(null);
                                                        }
                                                    }}
                                                    placeholder="Type comment and press Enter"
                                                    className="h-10 w-full px-3 rounded-xl outline-none"
                                                    style={{ border: `1px solid ${COLOR.line}` }}
                                                    autoFocus
                                                />
                                                <div className="text-xs mt-1" style={{ color: COLOR.subtext }}>
                                                    Enter to save · Esc to cancel
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* right sidebar */}
                <aside className="w-[360px] flex flex-col">
                    <div className="bg-white rounded-2xl shadow-sm border p-5" style={{ borderColor: COLOR.line }}>
                        <div className="flex items-center justify-between mb-3">
                            <div className="font-semibold" style={{ color: COLOR.text }}>
                                {quiz.title || "Quiz"}
                            </div>
                            <div className="text-sm">
                                <span className="font-semibold" style={{ color: COLOR.primary }}>
                                    {totalScore}
                                </span>
                                <span className="mx-1" style={{ color: COLOR.subtext }}>/</span>
                                <span className="font-semibold" style={{ color: COLOR.text }}>
                                    {maxScore}
                                </span>
                                <span className="ml-1" style={{ color: COLOR.subtext }}>
                                    pts
                                </span>
                            </div>
                        </div>

                        <div className="text-xs mb-4" style={{ color: COLOR.subtext }}>
                            <div className="font-semibold" style={{ color: COLOR.text }}>
                                Student
                            </div>
                            <div>ID: {studentId}</div>
                            <div>Attempt ID: {attempt?.id}</div>
                        </div>

                        <div className="space-y-3">
                            {parsedQuizItems.map((it, idx) => {
                                const snap = it.snapshot || {};
                                const points = it.points ?? snap.points ?? 0;
                                const ai = attemptItemByQuizItemId.get(Number(it.id));
                                const awarded = ai?.manualScore ?? ai?.finalScore ?? ai?.autoScore ?? 0;

                                const cmt = (commentsByItemId[it.id] ?? "").trim();

                                return (
                                    <div key={it.id}>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const el = questionRefs.current[it.id];
                                                if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                                            }}
                                            className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left"
                                            style={{ border: `1px solid ${COLOR.line}`, background: "#F9FBFF" }}
                                        >
                                            <span style={{ color: COLOR.text, fontWeight: 700 }}>Question {idx + 1}</span>
                                            <span className="text-sm" style={{ color: COLOR.subtext }}>
                                                <span style={{ color: awarded === 0 ? "#E53E3E" : COLOR.primary, fontWeight: 800 }}>
                                                    {awarded}
                                                </span>
                                                <span className="mx-1">/</span>
                                                <span style={{ color: COLOR.text, fontWeight: 800 }}>{points}</span>
                                            </span>
                                        </button>

                                        {/* ✅ comment block */}
                                        {cmt && (
                                            <div
                                                className="mt-2 px-3 py-2 rounded-xl text-sm"
                                                style={{ background: "#EDF2F7", border: `1px solid ${COLOR.line}`, color: COLOR.subtext }}
                                            >
                                                {cmt}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-4 text-xs" style={{ color: COLOR.subtext }}>
                        Tip: Click <b>Comments</b> then click a question to add comment. Click <b>Scoring</b> to set points.
                    </div>
                </aside>
            </div>
        </div>
    );
}
