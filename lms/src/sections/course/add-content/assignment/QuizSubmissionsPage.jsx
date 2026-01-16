import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../../../../contexts/AuthContext";

const VITE_QUIZ_API_DOMAIN = import.meta.env.VITE_QUIZ_API_DOMAIN_NAME;     // quiz / quizAttempt
const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME; // learn / course

const COLOR = {
    primary: "#566FE8",
    bg: "#F7FAFC",
    text: "#1A202C",
    subtext: "#718096",
    line: "#E2E8F0",
    header: "#EDF2F7",
    green: "#38A169",
    greenBg: "#C6F6D5",
};

const btn = (cls = "") => `cursor-pointer ${cls}`;
const btnDis = (cls = "") => `cursor-pointer disabled:cursor-not-allowed ${cls}`;

const IconSearch = ({ className = "w-4 h-4" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none">
        <path
            d="M21 21l-4.3-4.3m1.8-5.2a7 7 0 1 1-14 0 7 7 0 0 1 14 0Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
        />
    </svg>
);

const IconChat = ({ className = "w-5 h-5" }) => (
    <svg className={className} viewBox="0 0 24 24" fill="none">
        <path
            d="M21 14a4 4 0 0 1-4 4H9l-4 3v-3a4 4 0 0 1-2-3.5V7a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v7Z"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinejoin="round"
        />
    </svg>
);

const SegButton = ({ active, onClick, children }) => (
    <button
        onClick={onClick}
        className={btn("px-4 py-2 text-sm font-medium transition")}
        style={{
            background: active ? "#E9EDFF" : "transparent",
            color: active ? COLOR.primary : COLOR.subtext,
            borderRadius: 10,
        }}
    >
        {children}
    </button>
);

function formatState(state) {
    const s = String(state || "").trim();
    if (!s) return "";
    return s.replace(/_/g, " ").toUpperCase();
}

function formatTime(t) {
    if (!t) return "/";
    const d = new Date(t);
    return Number.isNaN(d.getTime()) ? String(t) : d.toLocaleString();
}

function statusPill(statusText) {
    const s = String(statusText || "").toUpperCase();

    if (s === "NO SUBMISSION") return { bg: "#FED7D7", fg: "#822727", border: "#FEB2B2" };
    if (s.includes("LATE")) return { bg: "#FEEBC8", fg: "#9C4221", border: "#FBD38D" };
    if (s.includes("IN PROGRESS")) return { bg: "#FEFCBF", fg: "#744210", border: "#FAF089" };
    if (s.includes("SUBMITTED") || s.includes("AUTO SUBMITTED")) return { bg: "#C6F6D5", fg: "#22543D", border: "#9AE6B4" };

    return { bg: "#EDF2F7", fg: "#2D3748", border: "#E2E8F0" };
}


function isAttemptGraded(a) {
    if (!a) return false;
    if (a.graded === true || a.isGraded === true) return true;

    const st = String(a.state || "").toUpperCase();
    if (st.includes("GRADED") || st.includes("PUBLISHED") || st.includes("REVIEW")) return true;

    if (a.manualScore != null) return true;

    return false;
}

export default function QuizSubmissionsPage() {
    const navigate = useNavigate();
    const { courseId, quizId } = useParams();
    const { user } = useAuth();

    const [rows, setRows] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errMsg, setErrMsg] = useState("");

    // UI state
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [gradeFilter, setGradeFilter] = useState("all");
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 12;

    const [courseInfo, setCourseInfo] = useState({ name: "" });
    const [quizInfo, setQuizInfo] = useState({ title: "" });

    // ===== load: course + quiz + roster + latestByQuiz =====
    useEffect(() => {
        if (!user?.accessToken || !courseId || !quizId) return;

        let cancelled = false;

        (async () => {
            setLoading(true);
            setErrMsg("");

            try {
                const token = user.accessToken;

                const [courseRes, quizRes, rosterRes, attemptsRes] = await Promise.all([
                    axios.get(`${VITE_COURSE_API_DOMAIN}/course/selectById/${courseId}`, { headers: { token } }),
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quiz/selectById/${quizId}`, { headers: { token } }),
                    axios.get(`${VITE_COURSE_API_DOMAIN}/learn/selectByCourseId/${courseId}`, { headers: { token } }),
                    axios.get(`${VITE_QUIZ_API_DOMAIN}/quizAttempt/latestByQuiz`, {
                        headers: { token },
                        params: { quizId: Number(quizId) },
                    }),
                ]);

                if (cancelled) return;

                const c = courseRes.data?.data || null;
                const q = quizRes.data?.data || null;
                setCourseInfo({ name: c?.name ?? "" });
                setQuizInfo({ title: q?.title ?? "" });

                const rosterAll = Array.isArray(rosterRes.data?.data) ? rosterRes.data.data : [];
                const roster = rosterAll.filter((u) => String(u?.level || "").toUpperCase() === "STUDENT");

                const attempts = Array.isArray(attemptsRes.data?.data) ? attemptsRes.data.data : [];
                const attemptByStudentId = new Map();
                for (const a of attempts) {
                    const sid = Number(a?.studentId);
                    if (Number.isFinite(sid)) attemptByStudentId.set(sid, a);
                }

                // roster 顺序输出 + 没 submission 的补 NO SUBMISSION
                const merged = roster.map((stu, idx) => {
                    const sid = Number(stu?.id);
                    const attempt = attemptByStudentId.get(sid) || null;

                    if (!attempt) {
                        return {
                            key: `nosub-${sid || idx}`,
                            studentId: sid,
                            studentName: stu?.name || stu?.username || `Student ${sid}`,
                            studentEmail: stu?.email || "",
                            statusText: "NO SUBMISSION",
                            assignmentType: "Quiz",
                            submitTime: "/",
                            scoreText: "-",
                            graded: false,
                            actionLabel: "Grade",
                            raw: null,
                        };
                    }

                    const statusText = formatState(attempt.state);
                    const scoreText = attempt.finalScore == null ? "-" : String(attempt.finalScore);
                    const submitTime = formatTime(attempt.submittedAt || attempt.updatedAt || attempt.startedAt);

                    const graded = isAttemptGraded(attempt);
                    const actionLabel = graded ? "Review" : "Grade";

                    return {
                        key: `att-${attempt.id ?? sid ?? idx}`,
                        studentId: sid,
                        studentName: stu?.name || stu?.username || `Student ${sid}`,
                        studentEmail: stu?.email || "",
                        statusText: statusText || "",
                        assignmentType: "Quiz",
                        submitTime,
                        scoreText,
                        graded,
                        actionLabel,
                        raw: attempt,
                    };
                });

                setRows(merged);
                setCurrentPage(1);
            } catch (e) {
                console.error(e);
                if (!cancelled) {
                    setErrMsg("Failed to load quiz submissions.");
                    setRows([]);
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [courseId, quizId, user?.accessToken]);

    // ===== status dropdown options (auto) =====
    const statusOptions = useMemo(() => {
        const set = new Set();
        for (const r of rows) {
            if (r?.statusText) set.add(r.statusText);
        }
        const arr = Array.from(set);
        arr.sort((a, b) => {
            if (a === "NO SUBMISSION") return -1;
            if (b === "NO SUBMISSION") return 1;
            return a.localeCompare(b);
        });
        return arr;
    }, [rows]);

    // ===== filter + search =====
    const filteredRows = useMemo(() => {
        const q = (searchTerm || "").trim().toLowerCase();

        return rows.filter((r) => {
            const name = String(r.studentName || "").toLowerCase();
            const email = String(r.studentEmail || "").toLowerCase();
            const matchesSearch = !q || name.includes(q) || email.includes(q);

            const matchesStatus = statusFilter === "all" ? true : r.statusText === statusFilter;

            const matchesGrade =
                gradeFilter === "all" ? true : gradeFilter === "graded" ? r.graded : !r.graded;

            return matchesSearch && matchesStatus && matchesGrade;
        });
    }, [rows, searchTerm, statusFilter, gradeFilter]);

    // counts
    const gradedCount = useMemo(() => filteredRows.filter((r) => r.graded).length, [filteredRows]);
    const totalCount = filteredRows.length;

    // pagination
    const totalPages = Math.max(1, Math.ceil(filteredRows.length / itemsPerPage));
    const startIdx = (currentPage - 1) * itemsPerPage;
    const currentSubmissions = filteredRows.slice(startIdx, startIdx + itemsPerPage);

    const goToPage = (p) => {
        if (p >= 1 && p <= totalPages) setCurrentPage(p);
    };

    const courseTitle = useMemo(() => {
        const name = (courseInfo.name || "").trim();
        return name ? name : courseId ? `[Course ${courseId}]` : "Course";
    }, [courseInfo.name, courseId]);

    const onGradeOrReview = (row) => {
        const mode = row.graded ? "review" : "grade";
        navigate(`/course/${courseId}/quiz/${quizId}/grade?studentId=${row.studentId}&mode=${mode}`);
    };

    return (
        <div className="min-h-screen" style={{ background: COLOR.bg }}>
            <div className="max-w-[1280px] mx-auto px-6 py-6">
                {/* Top header line */}
                <div className="flex items-center justify-between mb-4 relative">
                    {/* Course title */}
                    <div className="flex items-center gap-2">
                        <div className="text-xl font-semibold" style={{ color: COLOR.text }}>
                            {courseTitle}
                        </div>
                    </div>

                    {/* Quiz title center */}
                    {quizInfo.title && (
                        <div
                            className="absolute left-1/2 -translate-x-1/2 text-base font-semibold"
                            style={{ color: COLOR.text }}
                        >
                            Quiz: {quizInfo.title}
                        </div>
                    )}

                    {/* Right counts */}
                    <div className="flex items-center gap-8 text-sm" style={{ color: COLOR.subtext }}>
                        <div>
                            <span className="mr-2">Graded</span>
                            <span className="font-semibold" style={{ color: COLOR.text }}>
                                {gradedCount}/{totalCount}
                            </span>
                        </div>
                        <div>
                            <span className="mr-2">Total</span>
                            <span className="font-semibold" style={{ color: COLOR.text }}>
                                {totalCount}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Toolbar: search + graded/ungraded + status dropdown */}
                <div className="flex items-center justify-between mb-4">
                    {/* Search */}
                    <div className="relative w-[360px]">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#A0AEC0" }}>
                            <IconSearch />
                        </div>
                        <input
                            value={searchTerm}
                            onChange={(e) => {
                                setSearchTerm(e.target.value);
                                setCurrentPage(1);
                            }}
                            placeholder="Search"
                            className="w-full h-10 pl-10 pr-3 rounded-xl outline-none bg-white"
                            style={{ border: `1px solid ${COLOR.line}` }}
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        {/* Graded/Ungraded segmented filter */}
                        <div
                            className="h-10 flex items-center p-1 rounded-xl"
                            style={{ background: "#EEF2FF", border: `1px solid ${COLOR.line}` }}
                        >
                            <SegButton
                                active={gradeFilter === "ungraded"}
                                onClick={() => {
                                    setGradeFilter(gradeFilter === "ungraded" ? "all" : "ungraded");
                                    setCurrentPage(1);
                                }}
                            >
                                Ungraded
                            </SegButton>
                            <SegButton
                                active={gradeFilter === "graded"}
                                onClick={() => {
                                    setGradeFilter(gradeFilter === "graded" ? "all" : "graded");
                                    setCurrentPage(1);
                                }}
                            >
                                Graded
                            </SegButton>
                        </div>

                        {/* Status dropdown */}
                        <div className="flex items-center gap-3">
                            <div className="text-sm font-semibold" style={{ color: COLOR.subtext }}>
                                Status
                            </div>
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setCurrentPage(1);
                                }}
                                className="h-10 px-3 rounded-xl bg-white outline-none"
                                style={{ border: `1px solid ${COLOR.line}`, color: COLOR.text, minWidth: 220 }}
                            >
                                <option value="all">All</option>
                                {statusOptions.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Loading / Error */}
                {(loading || errMsg) && (
                    <div className="mb-3 text-sm" style={{ color: errMsg ? "#C53030" : COLOR.subtext }}>
                        {loading ? "Loading..." : errMsg}
                    </div>
                )}

                {/* Table */}
                <div className="bg-white rounded-2xl overflow-hidden" style={{ border: `1px solid ${COLOR.line}` }}>
                    {/* Header row */}
                    <div className="px-4 pt-4">
                        <div
                            className="grid grid-cols-[1.6fr_0.8fr_0.9fr_0.9fr_0.6fr_0.8fr_0.2fr] items-center px-5 py-3 rounded-xl text-sm"
                            style={{ background: COLOR.header, color: COLOR.subtext }}
                        >
                            <div>Students Name</div>
                            <div>Status</div>
                            <div>Assignments Type</div>
                            <div>Submit time</div>
                            <div>Score</div>
                            <div className="text-right pr-2"> </div>
                            <div className="text-right"> </div>
                        </div>
                    </div>

                    {/* Rows */}
                    <div className="px-4 pb-2">
                        {currentSubmissions.map((r) => {
                            const pill = statusPill(r.statusText);

                            const isReview = r.actionLabel === "Review";

                            return (
                                <div
                                    key={r.key}
                                    className="grid grid-cols-[1.6fr_0.8fr_0.9fr_0.9fr_0.6fr_0.8fr_0.2fr] items-center px-5 py-4"
                                    style={{ borderBottom: `1px solid ${COLOR.line}` }}
                                >
                                    {/* Student */}
                                    <div className="flex items-center gap-3">
                                        <div className="relative">
                                            <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden flex items-center justify-center">
                                                <span className="text-sm">👤</span>
                                            </div>
                                            <div
                                                className="absolute bottom-0 right-0 w-3 h-3 rounded-full"
                                                style={{ background: "#48BB78", border: "2px solid white" }}
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <div className="font-semibold truncate" style={{ color: COLOR.text }}>
                                                {r.studentName}
                                            </div>
                                            <div className="text-sm truncate" style={{ color: COLOR.subtext }}>
                                                {r.studentEmail}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Status */}
                                    <div>
                                        <span
                                            className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold"
                                            style={{
                                                background: pill.bg,
                                                color: pill.fg,
                                                border: `1px solid ${pill.border}`,
                                            }}
                                        >
                                            {r.statusText}
                                        </span>
                                    </div>

                                    {/* Type */}
                                    <div className="text-sm" style={{ color: COLOR.text }}>
                                        {r.assignmentType}
                                    </div>

                                    {/* Submit time */}
                                    <div className="text-sm" style={{ color: COLOR.text }}>
                                        {r.submitTime}
                                    </div>

                                    {/* Score */}
                                    <div className="text-sm font-semibold" style={{ color: COLOR.primary }}>
                                        {r.scoreText}
                                    </div>

                                    {/* Action */}
                                    <div className="flex justify-end pr-2">
                                        <button
                                            onClick={() => onGradeOrReview(r)}
                                            className={btn("h-9 px-6 rounded-full text-sm font-semibold text-white hover:opacity-95")}
                                            style={{ background: isReview ? COLOR.green : COLOR.primary }}
                                        >
                                            {r.actionLabel}
                                        </button>
                                    </div>

                                    {/* Chat icon */}
                                    <div className="flex justify-end">
                                        <button
                                            className={btn("w-9 h-9 rounded-xl flex items-center justify-center hover:bg-gray-50")}
                                            style={{ border: `1px solid ${COLOR.line}`, color: "#A0AEC0" }}
                                            aria-label="Chat"
                                        >
                                            <IconChat />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}

                        {!loading && currentSubmissions.length === 0 && (
                            <div className="px-5 py-10 text-sm" style={{ color: COLOR.subtext }}>
                                No data.
                            </div>
                        )}
                    </div>

                    {/* Pagination */}
                    <div className="flex items-center justify-end gap-2 px-6 py-4">
                        <button
                            onClick={() => goToPage(currentPage - 1)}
                            disabled={currentPage === 1}
                            className={btnDis("w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-40 hover:bg-gray-50")}
                            style={{ border: `1px solid ${COLOR.line}`, color: COLOR.subtext }}
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                                <path d="M15 6l-6 6 6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        </button>

                        <PageBtn page={1} currentPage={currentPage} goToPage={goToPage} />
                        {currentPage > 2 && <span className="px-1" style={{ color: COLOR.subtext }}>…</span>}
                        {currentPage !== 1 && currentPage !== totalPages && (
                            <PageBtn page={currentPage} currentPage={currentPage} goToPage={goToPage} />
                        )}
                        {totalPages > 1 && (
                            <>
                                {currentPage < totalPages - 1 && <span className="px-1" style={{ color: COLOR.subtext }}>…</span>}
                                <PageBtn page={totalPages} currentPage={currentPage} goToPage={goToPage} />
                            </>
                        )}

                        <button
                            onClick={() => goToPage(currentPage + 1)}
                            disabled={currentPage === totalPages}
                            className={btnDis("w-9 h-9 rounded-xl flex items-center justify-center disabled:opacity-40 hover:bg-gray-50")}
                            style={{ border: `1px solid ${COLOR.line}`, color: COLOR.subtext }}
                        >
                            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none">
                                <path d="M9 6l6 6-6 6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                            </svg>
                        </button>
                    </div>
                </div>

                <div className="mt-4">
                    <button
                        onClick={() => navigate(-1)}
                        className={btn("px-4 py-2 rounded-xl hover:bg-white/60")}
                        style={{ color: COLOR.subtext }}
                    >
                        ← Back
                    </button>
                </div>
            </div>
        </div>
    );
}

function PageBtn({ page, currentPage, goToPage }) {
    const active = page === currentPage;
    return (
        <button
            onClick={() => goToPage(page)}
            className={btn("w-9 h-9 rounded-xl text-sm font-semibold")}
            style={{
                background: active ? COLOR.primary : "transparent",
                color: active ? "white" : COLOR.subtext,
            }}
        >
            {page}
        </button>
    );
}
