import React, { useEffect, useState } from "react";
import dayjs from "dayjs";
import axios from "axios";

const VITE_QUIZ_API_DOMAIN = import.meta.env.VITE_QUIZ_API_DOMAIN_NAME;

const QuizTakeModal = ({ isOpen, onClose, quiz, user, onStart }) => {
    const [integrityChecked, setIntegrityChecked] = useState(false);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (!isOpen) {
            setIntegrityChecked(false);
            setLoading(false);
        }
    }, [isOpen]);

    const formatTime = (sec) => {
        const m = Math.floor(sec / 60);
        const s = sec % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    };

    const timeLimitSeconds = (quiz?.timeLimitMinutes || 0) * 60;

    const handleStart = async () => {
        if (!quiz || !user) return;
        if (loading) return;

        try {
            setLoading(true);

            const payload = {
                id: 0,
                quizId: quiz.id,
                studentId: user.id,
                attemptNo: 0,
                startedAt: dayjs().toISOString(),
                submittedAt: null,
                timeSpentSeconds: 0,
                state: "IN_PROGRESS",
                autoScore: 0,
                manualScore: 0,
                finalScore: 0,
                updatedAt: dayjs().toISOString(),
            };

            const res = await axios.post(
                `${VITE_QUIZ_API_DOMAIN}/quizAttempt/add`,
                payload,
                {
                    headers: { token: user.accessToken },
                }
            );

            if (res.data.code !== "200") {
                alert("Failed to start quiz");
                return;
            }

            const quizAttemptId =
                res.data.data?.quizAttemptId ?? res.data.data?.id;

            if (!quizAttemptId) {
                alert("Failed to get quizAttemptId");
                return;
            }
            onStart?.(quizAttemptId);
            onClose?.();
        } catch (e) {
            console.error("start quiz failed:", e);
            alert("Failed to start quiz");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen || !quiz) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm">
            <div className="relative w-full max-w-3xl max-h-[90vh] bg-white rounded-2xl shadow-xl flex flex-col">
                {/* header */}
                <div className="flex items-center justify-between px-8 py-5 border-b border-gray-200">
                    <div className="flex items-center gap-3">
                        <button
                            className="p-1 rounded-full hover:bg-gray-100"
                            onClick={onClose}
                        >
                            <img src="/icons/course/arrow-left-v2.png" alt="back" />
                        </button>
                        <span className="text-gray-500 text-sm">Exam / Quiz</span>
                    </div>
                    <button
                        className="text-gray-400 text-2xl leading-none"
                        onClick={onClose}
                    >
                        ×
                    </button>
                </div>

                {/* body */}
                <div className="flex-1 px-16 py-10 overflow-y-auto">
                    <h2 className="text-2xl font-semibold mb-8">{quiz.title}</h2>

                    <div className="space-y-4 text-sm text-gray-600 mb-10">
                        <div className="flex items-center gap-4">
                            <img src="/icons/assignments/clock.png" className="w-4 h-4" />
                            <span className="w-24 text-gray-400">Due time</span>
                            <span>
                                {quiz.dueTime
                                    ? dayjs(quiz.dueTime).format("MMM D, YYYY HH:mm")
                                    : "-"}
                            </span>
                        </div>

                        <div className="flex items-center gap-4">
                            <img src="/icons/assignments/clock.png" className="w-4 h-4" />
                            <span className="w-24 text-gray-400">Time Limit</span>
                            <span>{formatTime(timeLimitSeconds)}</span>
                        </div>

                        <div className="flex items-start gap-4">
                            <input
                                id="integrity"
                                type="checkbox"
                                className="mt-1"
                                checked={integrityChecked}
                                onChange={(e) => setIntegrityChecked(e.target.checked)}
                            />
                            <div>
                                <label
                                    htmlFor="integrity"
                                    className="text-gray-600 font-medium"
                                >
                                    Check Integrity
                                </label>
                                <p className="text-xs text-gray-400 max-w-xl mt-1">
                                    I affirm my commitment to academic integrity by certifying that I have neither sought nor received any
                                    unauthorized assistance, directly or indirectly, in completing this quiz, and that all submitted answers
                                    represent my own independent work.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-10 flex justify-end gap-3">
                        <button
                            className="px-5 py-2 rounded-xl border border-gray-300 text-gray-700 text-sm"
                            onClick={onClose}
                        >
                            Cancel
                        </button>

                        <button
                            className={`px-6 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 ${!integrityChecked || loading
                                ? "bg-[#A0AEC0] text-white cursor-not-allowed"
                                : "bg-[rgba(86,111,232,1)] hover:bg-[rgba(86,111,232,0.9)] text-white"
                                }`}
                            disabled={!integrityChecked || loading}
                            onClick={handleStart}
                        >
                            Continue
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default QuizTakeModal;
