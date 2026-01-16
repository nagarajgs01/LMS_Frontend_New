import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import dayjs from "dayjs";
import axios from "axios";
import { useAuth } from "../../../../contexts/AuthContext";

const VITE_QUIZ_API_DOMAIN = import.meta.env.VITE_QUIZ_API_DOMAIN_NAME;

const QuizTakePage = () => {
    const { courseId, quizId } = useParams();
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { user } = useAuth();

    const attemptIdRaw = searchParams.get("attemptId");
    const attemptId = attemptIdRaw ? Number(attemptIdRaw) : null;

    const [quiz, setQuiz] = useState(null);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const [answers, setAnswers] = useState({}); // { quizItemId: payload }
    const [timeLeft, setTimeLeft] = useState(0); // seconds
    const [timeSpent, setTimeSpent] = useState(0); // seconds
    const [submitting, setSubmitting] = useState(false);

    const questionRefs = useRef([]);
    const timerIdRef = useRef(null);
    const heartBeatIdRef = useRef(null);
    const hasSubmittedRef = useRef(false);

    const startedAtMsRef = useRef(null);

    const latestAttemptMetaRef = useRef({
        startedAtIso: null,
        timeLimitSeconds: 0,
    });

    const handleBack = () => {
        if (window.history.length > 1) {
            navigate(-1);
        } else {
            window.close();
            navigate(`/course/${courseId}`);
        }
    };

    // --------- load quiz + items ----------
    useEffect(() => {
        if (!user?.accessToken || !quizId) return;

        (async () => {
            setLoading(true);
            try {
                const [qRes, iRes] = await Promise.all([
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quiz/selectById/${quizId}`, {
                        headers: { token: user.accessToken },
                    }),
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quizItem/selectByQuizId/${quizId}`, {
                        headers: { token: user.accessToken },
                    }),
                ]);

                const q = qRes.data?.data || null;
                const its = iRes.data?.data || [];

                setQuiz(q);
                setItems(its);

                const totalSeconds = (q?.timeLimitMinutes || 0) * 60;
                setTimeLeft(totalSeconds);
                setTimeSpent(0);

                startedAtMsRef.current = Date.now();
                latestAttemptMetaRef.current.timeLimitSeconds = totalSeconds;
            } catch (e) {
                console.error("load quiz failed:", e);
                alert("Failed to load quiz");
                navigate(-1);
            } finally {
                setLoading(false);
            }
        })();
    }, [quizId, user?.accessToken, navigate]);

    // ---------- parse items to snapshot ----------
    const parsedItems = useMemo(() => {
        return (items || []).map((it) => {
            let snapshot = {};
            try {
                snapshot = typeof it.questionSnapshot === "string" ? JSON.parse(it.questionSnapshot) : it.questionSnapshot || {};
            } catch {
                snapshot = {};
            }
            return { ...it, snapshot };
        });
    }, [items]);

    // ---------- answer change ----------
    const handleAnswerChange = (quizItemId, payload) => {
        setAnswers((prev) => ({
            ...prev,
            [quizItemId]: payload,
        }));
    };

    // ---------- format helpers ----------
    const formatTime = (sec) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const totalSeconds = (quiz?.timeLimitMinutes || 0) * 60;

    // ---------- helper: compute spent seconds ----------
    const computeSpentSeconds = () => {
        if (typeof timeSpent === "number" && timeSpent > 0) return timeSpent;
        if (startedAtMsRef.current) return Math.max(0, Math.floor((Date.now() - startedAtMsRef.current) / 1000));
        return 0;
    };

    // ---------- helper: update attempt (heartbeat / submit) ----------
    const updateAttempt = async ({ submitted = false } = {}) => {
        if (!quiz || !user?.accessToken || !attemptId) return;

        const nowIso = dayjs().toISOString();
        const spent = computeSpentSeconds();

        const payload = {
            id: attemptId,
            quizId: Number(quizId),
            studentId: user.id,
            timeSpentSeconds: spent,
            state: submitted ? "SUBMITTED" : "IN_PROGRESS",
            submittedAt: submitted ? nowIso : null,
            updatedAt: nowIso,
        };

        await axios.put(`${VITE_QUIZ_API_DOMAIN}/quizAttempt/update`, payload, {
            headers: { token: user.accessToken },
        });
    };

    // ---------- submit ----------
    const handleSubmit = async (auto = false) => {
        if (!quiz || !user || !attemptId) {
            alert("Missing quiz / user / attemptId.");
            return;
        }
        if (submitting) return;
        if (hasSubmittedRef.current) return;

        try {
            setSubmitting(true);

            // 1) save answers
            const attemptItemsPayload = parsedItems.map((it) => ({
                attemptId,
                quizItemId: it.id,
                questionId: it.questionId,
                answerPayload: answers[it.id] || {},
                needsGrading: it.snapshot?.type === "FREE_RESPONSE",
            }));

            if (attemptItemsPayload.length) {
                await axios.post(`${VITE_QUIZ_API_DOMAIN}/attemptItem/addBatch`, attemptItemsPayload, {
                    headers: { token: user.accessToken },
                });
            }

            // 2) update attempt：submittedAt + state=SUBMITTED
            await updateAttempt({ submitted: true });

            hasSubmittedRef.current = true;

            alert(auto ? "Time is up. Quiz submitted." : "Quiz submitted.");

            if (timerIdRef.current) clearInterval(timerIdRef.current);
            timerIdRef.current = null;
            if (heartBeatIdRef.current) clearInterval(heartBeatIdRef.current);
            heartBeatIdRef.current = null;

            window.close();
            if (!window.closed) {
                navigate(-1);
            }
        } catch (e) {
            console.error("submit quiz failed:", e);
            alert("Failed to submit quiz.");
        } finally {
            setSubmitting(false);
        }
    };

    // ---------- timer effect ----------
    useEffect(() => {
        if (!quiz) return;

        if (timerIdRef.current) return;

        const isTimed = totalSeconds > 0;

        timerIdRef.current = setInterval(() => {
            setTimeSpent((prev) => prev + 1);

            if (isTimed) {
                setTimeLeft((prev) => {
                    if (prev <= 1) {
                        if (!hasSubmittedRef.current && !submitting) {
                            handleSubmit(true);
                        }
                        return 0;
                    }
                    return prev - 1;
                });
            }
        }, 1000);

        return () => {
            if (timerIdRef.current) clearInterval(timerIdRef.current);
            timerIdRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quiz]);

    // ---------- heartbeat: every 15s update attempt ----------
    useEffect(() => {
        if (!quiz || !user?.accessToken || !attemptId) return;
        if (heartBeatIdRef.current) return;

        heartBeatIdRef.current = setInterval(async () => {
            try {
                if (hasSubmittedRef.current) return;
                await updateAttempt({ submitted: false });
            } catch (e) {
                console.warn("heartbeat update attempt failed:", e);
            }
        }, 15000);

        return () => {
            if (heartBeatIdRef.current) clearInterval(heartBeatIdRef.current);
            heartBeatIdRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quiz, user?.accessToken, attemptId]);

    // ---------- try save on pagehide / visibilitychange ----------
    useEffect(() => {
        if (!quiz || !user?.accessToken || !attemptId) return;

        const sendBeaconUpdate = () => {
            if (hasSubmittedRef.current) return;

            const spent = computeSpentSeconds();
            const nowIso = dayjs().toISOString();

            const payload = {
                id: attemptId,
                quizId: Number(quizId),
                studentId: user.id,
                timeSpentSeconds: spent,
                state: "IN_PROGRESS",
                submittedAt: null,
                updatedAt: nowIso,
            };

            // 尽力保存（不保证一定成功）
            try {
                const url = `${VITE_QUIZ_API_DOMAIN}/quizAttempt/update`;
                const blob = new Blob([JSON.stringify(payload)], { type: "application/json" });
                navigator.sendBeacon?.(url, blob);
            } catch (e) {
                // ignore
            }
        };

        const onPageHide = () => sendBeaconUpdate();

        const onVisibilityChange = () => {
            if (document.visibilityState === "hidden") {
                sendBeaconUpdate();
            }
        };

        window.addEventListener("pagehide", onPageHide);
        document.addEventListener("visibilitychange", onVisibilityChange);

        return () => {
            window.removeEventListener("pagehide", onPageHide);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [quiz, user?.accessToken, attemptId]);

    // ---------- loading ----------
    if (loading) return <div className="p-8">Loading...</div>;
    if (!quiz) return <div className="p-8">Quiz not found.</div>;

    // ============ UI ============
    return (
        <div className="w-full min-h-screen bg-[#F7FAFC] flex flex-col">
            {/* top header bar */}
            <div className="w-full flex items-center justify-between px-8 py-4 border-b border-gray-200 bg-white">
                <button onClick={handleBack}>← Back</button>

                <div className="flex items-center gap-3 text-sm text-gray-500">
                    <button className="px-2 py-1 rounded-full border border-gray-200 text-xs text-gray-400 cursor-default">‹</button>
                    <span>Page 1/1</span>
                    <button className="px-2 py-1 rounded-full border border-gray-200 text-xs text-gray-400 cursor-default">›</button>
                </div>

                <button
                    className="px-6 py-2 rounded-xl bg-[rgba(86,111,232,1)] text-white text-sm font-semibold hover:bg-[rgba(86,111,232,0.9)] disabled:bg-gray-300"
                    disabled={submitting || hasSubmittedRef.current}
                    onClick={() => handleSubmit(false)}
                >
                    {submitting ? "Submitting..." : "Submit"}
                </button>
            </div>

            {/* main content */}
            <div className="flex-1 flex px-12 py-8 gap-6">
                {/* center question card */}
                <div className="flex-1 flex justify-center">
                    <div className="w-full max-w-4xl bg-white rounded-2xl shadow-sm border border-gray-100 flex flex-col">
                        {/* card header */}
                        <div className="px-8 py-4 border-b border-gray-100 flex items-center justify-between text-sm text-gray-500">
                            <span className="font-medium text-gray-700">Questions</span>
                            <span>
                                {parsedItems.length} question{parsedItems.length === 1 ? "" : "s"}
                            </span>
                        </div>

                        {/* questions list */}
                        <div className="flex-1 overflow-y-auto px-8 py-6 space-y-8">
                            {parsedItems.map((it, index) => {
                                const q = it.snapshot || {};
                                const qType = q.type;
                                const value = answers[it.id] || {};
                                const points = it.points ?? q.points ?? 0;
                                const isMulti =
                                    qType === "MCQ_MULTI" ||
                                    (qType === "MCQ_SINGLE" &&
                                        Array.isArray(q.answerKey?.correct) &&
                                        q.answerKey.correct.length > 1);

                                return (
                                    <div
                                        key={it.id}
                                        ref={(el) => {
                                            questionRefs.current[index] = el;
                                        }}
                                        className="pb-6 border-b border-gray-100 last:border-b-0"
                                    >
                                        <div className="text-xs text-gray-500 mb-1">
                                            {isMulti && <span className="text-red-500 mr-1">*</span>}
                                            Question {index + 1}
                                        </div>

                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1">
                                                <div className="text-base font-medium text-gray-800 mb-3">
                                                    {q.stem || "No question text"}
                                                </div>

                                                {/* FREE_RESPONSE */}
                                                {qType === "FREE_RESPONSE" && (
                                                    <textarea
                                                        className="w-full min-h-[120px] border border-gray-300 rounded-xl px-3 py-2 text-sm outline-none focus:ring-1 focus:ring-[rgba(86,111,232,1)]"
                                                        placeholder="Comment..."
                                                        value={value.text || ""}
                                                        onChange={(e) => handleAnswerChange(it.id, { text: e.target.value })}
                                                    />
                                                )}

                                                {/* MCQ_SINGLE */}
                                                {qType === "MCQ_SINGLE" && (
                                                    <div className="space-y-2 mt-2">
                                                        {(q.choices || []).map((c) => (
                                                            <label key={c.label} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                                                <input
                                                                    type="radio"
                                                                    name={`q-${it.id}`}
                                                                    className="accent-[rgba(86,111,232,1)]"
                                                                    checked={value.selected === c.label}
                                                                    onChange={() => handleAnswerChange(it.id, { selected: c.label })}
                                                                />
                                                                <span>{c.text}</span>
                                                            </label>
                                                        ))}
                                                    </div>
                                                )}

                                                {/* MCQ_MULTI */}
                                                {qType === "MCQ_MULTI" && (
                                                    <div className="space-y-2 mt-2">
                                                        {(q.choices || []).map((c) => {
                                                            const selectedSet = new Set(value.selected || []);
                                                            const checked = selectedSet.has(c.label);
                                                            return (
                                                                <label key={c.label} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer">
                                                                    <input
                                                                        type="checkbox"
                                                                        className="accent-[rgba(86,111,232,1)]"
                                                                        checked={checked}
                                                                        onChange={(e) => {
                                                                            const next = new Set(value.selected || []);
                                                                            if (e.target.checked) next.add(c.label);
                                                                            else next.delete(c.label);
                                                                            handleAnswerChange(it.id, { selected: Array.from(next) });
                                                                        }}
                                                                    />
                                                                    <span>{c.text}</span>
                                                                </label>
                                                            );
                                                        })}
                                                    </div>
                                                )}
                                            </div>

                                            {/* points */}
                                            <div className="text-xs text-gray-500 flex-shrink-0 pl-4">
                                                <div className="text-[11px] uppercase tracking-wide">Points</div>
                                                <div className="text-[rgba(86,111,232,1)] font-semibold">{points}</div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* right sidebar */}
                <aside className="w-80 flex flex-col">
                    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
                        <div className="font-semibold text-gray-800 mb-1 break-words">{quiz.title}</div>
                        <div className="text-xs text-gray-500 mb-4">
                            <div className="font-medium">Student</div>
                            <div>{user?.name || "Student"}</div>
                        </div>

                        <div className="space-y-2 text-sm">
                            {parsedItems.map((it, index) => {
                                const snap = it.snapshot || {};
                                const points = it.points ?? snap.points ?? 0;
                                const isMulti =
                                    snap.type === "MCQ_MULTI" ||
                                    (snap.type === "MCQ_SINGLE" &&
                                        Array.isArray(snap.answerKey?.correct) &&
                                        snap.answerKey.correct.length > 1);

                                return (
                                    <button
                                        key={it.id}
                                        type="button"
                                        onClick={() => {
                                            const el = questionRefs.current[index];
                                            if (el) {
                                                el.scrollIntoView({ behavior: "smooth", block: "start" });
                                            }
                                        }}
                                        className="w-full flex items-center justify-between px-3 py-2 rounded-xl border border-gray-200 text-left hover:bg-indigo-50"
                                    >
                                        <span className="text-gray-700">
                                            {isMulti && <span className="text-red-500 mr-1">*</span>}
                                            Question {index + 1}
                                        </span>

                                        <span className="flex items-center gap-1 text-xs text-gray-500">
                                            <span>Points</span>
                                            <span className="text-[rgba(86,111,232,1)] font-semibold">{points}</span>
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* timer */}
                    <div className="mt-6">
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                            <div className="flex items-center gap-2">
                                <img src="/icons/assignments/clock.png" className="w-4 h-4" alt="clock" />
                                <span>{totalSeconds > 0 ? formatTime(timeLeft) : "No Limit"}</span>
                            </div>
                            {totalSeconds > 0 && <span className="text-gray-400">Used {formatTime(timeSpent)}</span>}
                        </div>

                        {totalSeconds > 0 && (
                            <div className="h-1 rounded-full bg-gray-200 overflow-hidden">
                                <div
                                    className="h-1 bg-[rgba(86,111,232,1)]"
                                    style={{
                                        width: `${Math.min(100, ((totalSeconds - timeLeft) / totalSeconds) * 100)}%`,
                                    }}
                                />
                            </div>
                        )}
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default QuizTakePage;
