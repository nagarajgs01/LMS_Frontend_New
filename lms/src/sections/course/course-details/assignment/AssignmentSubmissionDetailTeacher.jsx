import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";
import {
    selectAllSubmissions,
    updateSubmissionGrade,
    updateAssignmentPublish,
    getContentsBySubmissionId,
    getAssignmentById,
    selectGroupFinalByUser,
    ensureDownloadName,
    formatShortDateTime,
    formatLateDuration,
    parseApiDate,
    isGroupFromMeta,
    pickGroupId,
    getGroupIdForUser,
    getGroupNameByGroupingId,
    getGroupNameForUser,
    getGroupingNameById,
    getGroupNameById,

} from "./assignment_submission_CRUD_utils";
import { normalizeCourseContentItems } from "../../add-content/course_CRUD_utils";
import { ASSIGNMENT_TYPES } from "../../add-content/assignment/assignment_CRUD_utils";
import fetchFileById from "./../../../../utils/getFileUsingFileId.js";
//This is for LaTeX support
import { MathJax, MathJaxContext } from "better-react-mathjax";


function mimeFromDataUrl(s) {
    const m = /^data:([^;]+)/i.exec(s);
    return m ? m[1] : "application/octet-stream";
}

function buildAuthHeaders(token) {
    return token ? { token: token, Authorization: `Bearer ${token}` } : undefined;
}

// CAHNGES MADE BY RAJ START

const blobCache = new Map();

function pdfBlobFromBytes(bytes) {
    return new Blob([bytes], { type: "application/pdf" });
}

async function toPdfBlobUrl(item, token) {
    if (!item) return "";
    const c = item?.content ?? item?.blob ?? item?.src ?? item?.url ?? item ?? null;

    //Case 1: Blob or File
    if (c instanceof Blob || c instanceof File) {
        const buf = await c.arrayBuffer();
        return URL.createObjectURL(pdfBlobFromBytes(buf));
    }

    //Case 2: ArrayBuffer
    if (c instanceof ArrayBuffer || ArrayBuffer.isView(c)) {
        const buf = c instanceof ArrayBuffer ? c : c.buffer;
        return URL.createObjectURL(pdfBlobFromBytes(buf));
    }

    //Case 3: Base64 data URL
    if (typeof c === "string" && c.startsWith("data:")) {
        const base64 = c.split(",")[1] || "";
        try {
            const bin = atob(base64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return URL.createObjectURL(pdfBlobFromBytes(bytes));
        } catch {
            return "";
        }
    }

    //Case 4: HTTP/HTTPS URLs
    if (typeof c === "string" && /^https?:\/\//i.test(c)) {
        try {
            const res = await fetch(c, { headers: { token } });
            const blob = await res.blob();
            return URL.createObjectURL(blob);
        } catch {
            return "";
        }
    }

    //Case 5: Base64-encoded raw PDF
    if (typeof c === "string" && c.trim().startsWith("JVBERi0")) {
        const bin = atob(c.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return URL.createObjectURL(pdfBlobFromBytes(bytes));
    }

    //Case 6: Plain PDF string
    if (typeof c === "string" && c.startsWith("%PDF-")) {
        const bytes = new Uint8Array(c.length);
        for (let i = 0; i < c.length; i++) bytes[i] = c.charCodeAt(i) & 0xff;
        return URL.createObjectURL(pdfBlobFromBytes(bytes));
    }

    //Case 7: MinIO path ("disk/...") with caching (improved)
    if (typeof c === "string" && c.startsWith("disk/")) {
        try {
            const res = await fetch(
                `${import.meta.env.VITE_COURSE_API_DOMAIN_NAME}/files/downloadFileMinIO?bucket=lms-uploads&fileDest=${encodeURIComponent(c)}`,
                { headers: { token } }
            );

            if (!res.ok) throw new Error(`Fetch failed with ${res.status}`);

            const arrayBuffer = await res.arrayBuffer();

            const blob = new Blob([arrayBuffer], { type: "application/pdf" });
            const blobUrl = URL.createObjectURL(blob);

            blobCache.set(c, { blob, url: blobUrl });
            return blobUrl;
        } catch (err) {
            console.error("Failed to fetch MinIO file path:", err);
            return "";
        }
    }

    // Default
    return "";
}



async function toAnyBlobUrl(item, token) {
    if (!item) return "";

    // Try to reuse from cache first (by best available key)
    const cacheKey =
        (typeof item.content === "string" && item.content) ||
        (typeof item.path === "string" && item.path) ||
        (item.fileId != null ? `fileId:${item.fileId}` : null);

    if (cacheKey && blobCache.has(cacheKey)) {
        return blobCache.get(cacheKey);
    }

    // Resolve "content" candidate
    let c =
        item?.content ??
        item?.blob ??
        item?.src ??
        item?.url ??
        item?.path ??
        null;

    // Fallback: fetch by fileId if we have one but no content
    if (!c && item?.fileId != null) {
        try {
            const fileData = await fetchFileById(item.fileId, token);
            if (fileData?.blob) {
                const url = URL.createObjectURL(fileData.blob);
                if (cacheKey) blobCache.set(cacheKey, url);
                return url;
            }
        } catch {
            // continue to other strategies
        }
    }

    // Blob / File
    if (c instanceof Blob || c instanceof File) {
        const buf = await c.arrayBuffer();
        const url = URL.createObjectURL(new Blob([buf], { type: c.type || "application/octet-stream" }));
        if (cacheKey) blobCache.set(cacheKey, url);
        return url;
    }

    // ArrayBuffer / TypedArray
    if (c instanceof ArrayBuffer || ArrayBuffer.isView(c)) {
        const buf = c instanceof ArrayBuffer ? c : c.buffer;
        const url = URL.createObjectURL(new Blob([buf], { type: "application/octet-stream" }));
        if (cacheKey) blobCache.set(cacheKey, url);
        return url;
    }

    // String forms
    if (typeof c === "string") {
        const s = c.trim();
        if (!s) return "";

        // data: URL
        if (s.startsWith("data:")) {
            const base64 = s.split(",")[1] || "";
            const mime = mimeFromDataUrl(s);
            try {
                const bin = atob(base64);
                const bytes = new Uint8Array(bin.length);
                for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
                const url = URL.createObjectURL(new Blob([bytes], { type: mime }));
                if (cacheKey) blobCache.set(cacheKey, url);
                return url;
            } catch {
                return "";
            }
        }

        // raw PDF strings -> delegate to PDF helper
        if (s.startsWith("%PDF-") || s.startsWith("JVBERi0")) {
            const url = await toPdfBlobUrl({ content: s }, token);
            if (cacheKey && url) blobCache.set(cacheKey, url);
            return url;
        }

        // HTTP(S) direct
        if (/^https?:\/\//i.test(s)) {
            try {
                const res = await fetch(s, { headers: token ? { token, Authorization: `Bearer ${token}` } : undefined });
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                if (cacheKey) blobCache.set(cacheKey, url);
                return url;
            } catch {
                // fall through
            }
        }

        // MinIO path like "disk/…"
        if (s.startsWith("disk/")) {
            try {
                const api = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
                const res = await fetch(
                    `${api}/files/downloadFileMinIO?bucket=lms-uploads&fileDest=${encodeURIComponent(s)}`,
                    { headers: token ? { token, Authorization: `Bearer ${token}` } : undefined }
                );
                const blob = await res.blob();
                const url = URL.createObjectURL(blob);
                if (cacheKey) blobCache.set(cacheKey, url);
                return url;
            } catch {
                return "";
            }
        }

        // Unknown string: as a last resort, return empty (no reliable headers on <a> without token)
        return "";
    }

    return "";
}

//CHANGE END BY RAJ


const looksLikePdf = (f) => {
    const name = (f?.name || "").toLowerCase();
    const mime = (f?.mime || f?.type || "").toLowerCase();
    const url = (f?.url || f?.src || "").toLowerCase();
    const path = (f?.path || "").toLowerCase();
    return (
        mime.includes("application/pdf") ||
        mime === "pdf" ||
        name.endsWith(".pdf") ||
        url.includes(".pdf") ||
        path.endsWith(".pdf") ||
        String(f?.type).toLowerCase() === "pdf"
    );
};


// ---------- score format ----------
const formatScore = (v) => {
    if (v == null || v === "") return "-";
    const n = Number(v);
    if (!Number.isFinite(n)) return String(v);
    if (Math.abs(n - Math.round(n)) < 1e-9) return String(Math.round(n));
    return n.toFixed(2).replace(/\.?0+$/, "");
};

const USER_BASES = [
    import.meta.env.VITE_USER_API_DOMAIN_NAME,
    import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME,
    typeof window !== "undefined" ? `${window.location.origin}/api` : null,
].filter(Boolean);

async function fetchUserById(uid, token) {
    for (const base of USER_BASES) {
        const url = `${String(base).replace(/\/+$/, "")}/user/selectById/${uid}`;
        try {
            const res = await fetch(url, {
                headers: {
                    token: token || "",
                    "X-Timezone": Intl.DateTimeFormat().resolvedOptions().timeZone || "America/Los_Angeles",
                },
            });
            if (!res.ok) continue;
            const data = await res.json().catch(() => ({}));
            if (data?.code === "200" && data?.data) return data.data;
        } catch {
        }
    }
    return null;
}

const AssignmentSubmissionDetailTeacher = () => {
    const navigate = useNavigate();
    const { assignmentId, courseId } = useParams();
    const { state } = useLocation();
    const { user } = useAuth();

    const assignmentTitle = state?.title || "Assignment";

    //NEW code to add all students

    const [students, setStudents] = useState([]);

    const [subs, setSubs] = useState([]);
    const [stuIdx, setStuIdx] = useState(0);

    const [statusFilter, setStatusFilter] = useState("all");



    const submissionsByStudentId = React.useMemo(() => {
        const map = {};
        (subs || []).forEach(s => {
            const sid = Number(s?.studentId);
            if (Number.isFinite(sid) && !map[sid]) {
                map[sid] = s;
            }
        });
        return map;
    }, [subs]);

    const rows = React.useMemo(() => {
        return (students || []).map(stu => ({
            student: stu,
            submission: submissionsByStudentId[stu.id] || null,
        }));
    }, [students, submissionsByStudentId]);

    // NEW: filter rows by submission status
    const filteredRows = React.useMemo(() => {
        if (!rows.length) return [];

        return rows.filter(({ submission }) => {
            if (statusFilter === "all") return true;

            const hasSub = !!submission;

            if (statusFilter === "nosub") {
                return !hasSub;
            }

            if (!hasSub) return false;

            const isLate = Boolean(submission.late || submission.isLate);

            if (statusFilter === "late") return isLate;
            if (statusFilter === "ontime") return !isLate;

            return true;
        });
    }, [rows, statusFilter]);

    const currentRow = filteredRows[stuIdx] || null;
    const currentSub = currentRow?.submission || null;
    const currentStudent = currentRow?.student || null;


    //End Code

    const [files, setFiles] = useState([]);
    const [selIdx, setSelIdx] = useState(0);
    const selected = files[selIdx];

    const [previewUrl, setPreviewUrl] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");

    const [showGradeModal, setShowGradeModal] = useState(false);
    const [gradeInput, setGradeInput] = useState("");
    const [savedGrade, setSavedGrade] = useState(null);

    const [fullMark, setFullMark] = useState(null);


    const [userMap, setUserMap] = useState({});


    const [isGroup, setIsGroup] = useState(false);
    const [groupId, setGroupId] = useState(null);
    const [groupName, setGroupName] = useState(null);

    //ADDED BY RAJ FOR FEEDBACK SECTION
    const [feedback, setFeedback] = useState("");
    const [savedFeedback, setSavedFeedback] = useState("");

    const [studentAnswer, setStudentAnswer] = useState("");

    const mathJaxConfig = {
        tex: {
            inlineMath: [["$", "$"], ["\\(", "\\)"]],
            displayMath: [["$$", "$$"], ["\\[", "\\]"]],
        },
        chtml: {
            displayAlign: "left",
            linebreaks: { automatic: true },
        },
    };

    useEffect(() => {
        if (!courseId || !user?.accessToken) return;

        let cancelled = false;

        (async () => {
            try {
                const base = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;
                const res = await fetch(
                    `${base}/learn/selectByCourseId/${courseId}`,
                    {
                        headers: {
                            token: user.accessToken,
                            Authorization: `Bearer ${user.accessToken}`,
                        },
                    }
                );

                const json = await res.json();
                if (cancelled) return;

                if (json?.code === "200" && Array.isArray(json.data)) {
                    const sorted = [...json.data].sort((a, b) => {
                        const an = (a.name || a.username || "").toLowerCase();
                        const bn = (b.name || b.username || "").toLowerCase();
                        return an.localeCompare(bn);
                    });
                    setStudents(sorted);
                    setStuIdx(0); // start from first student
                } else {
                    setStudents([]);
                }
            } catch (e) {
                console.error("Failed to load students:", e);
                if (!cancelled) setStudents([]);
            }
        })();

        return () => { cancelled = true; };
    }, [courseId, user?.accessToken]);




    useEffect(() => {
        (async () => {
            const meta = await getAssignmentById(Number(assignmentId), user?.accessToken).catch(() => null);
            setIsGroup(isGroupFromMeta(meta));
        })();
    }, [assignmentId, user?.accessToken]);

    useEffect(() => {
        // whenever currentSub changes, update the student answer from API
        setStudentAnswer(currentSub?.studentComment || "");
    }, [currentSub]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!isGroup || !currentSub?.studentId) {
                setGroupId(null);
                setGroupName("");
                return;
            }
            const rec = await selectGroupFinalByUser(
                Number(assignmentId),
                Number(currentSub.studentId),
                user?.accessToken
            ).catch(() => null);
            const gid = rec?.groupId ?? rec?.group_id ?? rec?.group ?? null;
            setGroupId(gid);
            if (gid != null) {
                const name = await getGroupNameById(gid, user?.accessToken);
                if (!cancelled) setGroupName(name || "");
            } else {
                setGroupName("");
            }
        })();
        return () => { cancelled = true; };
    }, [isGroup, currentSub?.studentId, assignmentId, user?.accessToken]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const list = await selectAllSubmissions(
                    { assignmentId: Number(assignmentId), final: true },
                    user?.accessToken
                );
                if (cancelled) return;
                setSubs(Array.isArray(list) ? list : []);
                setStuIdx(0);
            } catch {
                if (!cancelled) setSubs([]);
            }
        })();
        return () => { cancelled = true; };
    }, [assignmentId, user?.accessToken]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const meta = await getAssignmentById(Number(assignmentId), user?.accessToken);
                if (cancelled) return;
                const fm =
                    meta?.fullMark != null ? Number(meta.fullMark) :
                        meta?.highestGrade != null ? Number(meta.highestGrade) : null;
                setFullMark(Number.isFinite(fm) ? fm : null);
                setIsGroup(isGroupFromMeta(meta));
            } catch {
                if (!cancelled) setFullMark(null);
            }
        })();
        return () => { cancelled = true; };
    }, [assignmentId, user?.accessToken]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            const ids = (subs || [])
                .map(s => Number(s?.studentId))
                .filter(id => Number.isFinite(id) && !userMap[id]);
            const unique = Array.from(new Set(ids));
            if (!unique.length) return;

            const results = await Promise.all(unique.map(id => fetchUserById(id, user?.accessToken)));
            if (cancelled) return;

            const patch = {};
            unique.forEach((id, i) => { if (results[i]) patch[id] = results[i]; });
            if (Object.keys(patch).length) {
                setUserMap(prev => ({ ...prev, ...patch }));
            }
        })();
        return () => { cancelled = true; };
    }, [subs, user?.accessToken]);

    useEffect(() => {
        if (!currentSub?.id) {
            setFeedback("");
            setSavedFeedback("");
            return;
        }
        setFeedback(currentSub?.comment || "");
        setSavedFeedback(currentSub?.comment || "");
    }, [currentSub, user?.accessToken]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setFiles([]); setSelIdx(0);
            setPreviewUrl(p => { if (p) URL.revokeObjectURL(p); return ""; });
            setDownloadUrl(p => { if (p) URL.revokeObjectURL(p); return ""; });

            if (!currentSub?.id) {
                setSavedGrade(null);
                return;
            }
            try {
                const raw = await getContentsBySubmissionId(currentSub.id, user?.accessToken);
                const normalized = await normalizeCourseContentItems(raw, user?.accessToken, false);
                const allowedTypes = new Set(["file", ...ASSIGNMENT_TYPES.map(t => (t || "").toLowerCase())]);
                const fileItems = (normalized || []).filter(b => allowedTypes.has((b?.type || "").toLowerCase()));

                if (cancelled) return;
                setFiles(fileItems.map((b, i) => ({
                    id: b.id ?? `f${i}`,
                    name: b.name || `file-${i + 1}`,
                    content: b.content ?? b.url ?? b.src ?? b.path ?? b.fileId ?? null,
                    mime: b.mime || "",
                    type: "file",
                })));
                setSavedGrade(typeof currentSub.grade === "number" ? currentSub.grade : null);
            } catch {
                if (!cancelled) setFiles([]);
            }
        })();
        return () => { cancelled = true; };
    }, [currentSub, user?.accessToken]);

    useEffect(() => {
        let alive = true;
        (async () => {
            if (!selected || !looksLikePdf(selected)) return;

            const url = await toPdfBlobUrl(selected, user?.accessToken);
            console.log("📄 Previewing blob URL:", url);

            if (alive) setPreviewUrl(url);
        })();

        return () => {
            // 🕒 revoke after a small delay to prevent premature unload
            const lastUrl = previewUrl;
            setTimeout(() => {
                if (lastUrl) URL.revokeObjectURL(lastUrl);
            }, 3000);
            alive = false;
        };
    }, [selected, user?.accessToken]);


    useEffect(() => {
        let alive = true;
        (async () => {
            setDownloadUrl(p => { if (p) URL.revokeObjectURL(p); return ""; });
            if (!selected) return;
            const url = await toAnyBlobUrl(selected, user?.accessToken);
            if (alive) setDownloadUrl(url);
        })();
        return () => { alive = false; };
    }, [selected, user?.accessToken]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!isGroup) { setGroupId(null); return; }
            const gidLocal = pickGroupId(currentSub);
            if (gidLocal != null) { setGroupId(gidLocal); return; }
            if (!currentSub?.studentId) { setGroupId(null); return; }
            try {
                const rec = await selectGroupFinalByUser(
                    Number(assignmentId),
                    Number(currentSub.studentId),
                    user?.accessToken
                );
                if (!cancelled) setGroupId(pickGroupId(rec));
            } catch {
                if (!cancelled) setGroupId(null);
            }
        })();
        return () => { cancelled = true; };
    }, [isGroup, currentSub, assignmentId, user?.accessToken]);


    const openGradeModal = () => {
        setGradeInput(savedGrade != null ? String(savedGrade) : "");
        setShowGradeModal(true);
    };

    const saveGrade = async () => {
        const g = Number(gradeInput);
        if (!Number.isFinite(g)) { alert("Please input a valid grade."); return; }
        if (!currentSub?.id || !currentSub?.studentId) { alert("No student selected."); return; }
        try {
            await updateSubmissionGrade({
                id: Number(currentSub.id),
                assignmentId: Number(assignmentId),
                studentId: Number(currentSub.studentId),
                graderId: Number(user?.id || 0),
                status: "graded",
                grade: g,
                comment: feedback,
                final: true,
            }, user?.accessToken, { isGroup }); // <—
            setSavedGrade(g);
            setShowGradeModal(false);
            setSubs(prev =>
                prev.map(s =>
                    Number(s.id) === Number(currentSub.id)
                        ? { ...s, grade: g, comment: feedback }
                        : s
                )
            );


            alert("Saved.");
        } catch (e) {
            console.error("save grade failed:", e);
            alert(`Save failed.\n${e?.message || ""}`);
        }
    };

    // ADDED BY RAJ FOR FEEDBACK
    const onPublish = async () => {
        try {
            await saveFeedbackIfChanged();

            await updateAssignmentPublish(assignmentId, true, user?.accessToken);

            alert("Published.");
        } catch (e) {
            alert("Publish failed.\n" + (e?.message || ""));
        }
    };

    const saveFeedbackIfChanged = async () => {
        if (!currentSub?.id || !currentSub?.studentId) return;

        // If no change, no save
        if (feedback === savedFeedback) return;

        try {
            await updateSubmissionGrade(
                {
                    id: Number(currentSub.id),
                    assignmentId: Number(assignmentId),
                    studentId: Number(currentSub.studentId),
                    graderId: Number(user?.id || 0),
                    status: "graded",
                    grade: savedGrade,
                    comment: feedback,
                    final: true,
                },
                user?.accessToken,
                { isGroup }
            );

            setSubs(prev =>
                prev.map(s =>
                    Number(s.id) === Number(currentSub.id)
                        ? { ...s, comment: feedback }
                        : s
                )
            );


            setSavedFeedback(feedback);
            console.log("Feedback saved before navigation.");
        } catch (err) {
            console.error("Failed to save feedback:", err);
        }
    };

    //END OF CODE BY RAJ 


    const currentStudentLabel = (() => {
        if (!currentStudent) return "Student";
        return currentStudent.name || currentStudent.username || `Student #${currentStudent.id}`;
    })();


    const submittedAt = currentSub?.date || currentSub?.updatedAt || currentSub?.createdAt || null;


    return (
        <div className="w-full min-h-screen p-4">
            <div className="flex items-center justify-between mb-3">
                <button onClick={() => navigate(-1)} className="rounded-lg px-3 py-2 bg-gray-100 hover:bg-gray-200" aria-label="Back">←</button>
                <button className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-500 text-sm" onClick={onPublish}>Publish</button>
            </div>

            <div className="grid grid-cols-[1fr_320px] gap-6">
                <div>
                    <div className="flex items-center gap-6 mb-2">
                        {/* Status Filter Dropdown */}
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-600">Filter</label>
                            <select
                                className="border rounded px-3 py-2 text-sm min-w-[180px]"
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setStuIdx(0);
                                }}
                            >
                                <option value="all">All students</option>
                                <option value="ontime">Submitted on time</option>
                                <option value="late">Submitted late</option>
                                <option value="nosub">Not submitted</option>
                            </select>
                        </div>
                        
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-gray-600">Preview File</label>
                            <select
                                className="border rounded px-3 py-2 text-sm min-w-[240px]"
                                value={selIdx}
                                onChange={(e) => setSelIdx(Number(e.target.value))}
                            >
                                {files.length
                                    ? files.map((f, i) => (
                                        <option key={f.id} value={i}>
                                            {f.name}
                                        </option>
                                    ))
                                    : <option value={0}>No files</option>}
                            </select>
                        </div>
                    </div>


                    {/* === File Preview Section === */}
                    {selected ? (
                        looksLikePdf(selected) ? (
                            previewUrl ? (
                                <object
                                    data={previewUrl}
                                    type="application/pdf"
                                    className="w-full h-[640px] rounded bg-white"
                                >
                                    <div className="w-full h-[640px] flex items-center justify-center text-sm text-gray-600">
                                        PDF preview not supported.
                                    </div>
                                </object>
                            ) : (
                                <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-500 text-sm">
                                    Loading preview…
                                </div>
                            )
                        ) : (
                            <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-500 text-sm text-center px-4">
                                Preview not supported for this file type.
                            </div>
                        )
                    ) : (
                        <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-400">
                            No file selected
                        </div>
                    )}

                    {/* === Download link: ALWAYS show when we have a file === */}
                    {selected && downloadUrl && (
                        <div className="mt-2 flex items-center gap-4 text-sm">
                            <a
                                className="underline text-gray-700 hover:text-gray-900"
                                href={downloadUrl}
                                download={ensureDownloadName(selected)}
                                title={`Download ${ensureDownloadName(selected)}`}
                            >
                                Download {ensureDownloadName(selected)}
                            </a>
                        </div>
                    )}


                    <div className="flex items-center justify-between mt-3">
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-600 text-sm disabled:opacity-50"
                            onClick={async () => {
                                await saveFeedbackIfChanged();
                                setStuIdx(i => Math.max(0, i - 1));
                            }}
                            disabled={stuIdx <= 0 || filteredRows.length === 0}
                        >
                            ‹ Previous Student
                        </button>

                        <div className="text-sm text-gray-500">
                            {filteredRows.length
                                ? `Student ${stuIdx + 1} / ${filteredRows.length}`
                                : "No students"}
                        </div>

                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-sm disabled:opacity-50"
                            onClick={async () => {
                                await saveFeedbackIfChanged();
                                setStuIdx(i => Math.min(filteredRows.length - 1, i + 1));
                            }}
                            disabled={stuIdx >= filteredRows.length - 1 || filteredRows.length === 0}
                        >
                            Next Student ›
                        </button>
                    </div>

                </div>

                <div className="flex flex-col gap-6">
                    <aside className="rounded-2xl p-4" style={{ backgroundColor: "#E2E8F0" }}>
                        <div className="font-semibold text-gray-800 break-words">{assignmentTitle}</div>

                        <div className="text-sm text-gray-700 space-y-4 mt-4">
                            <div className={`grid ${isGroup ? "grid-cols-2" : "grid-cols-1"} gap-x-6`}>
                                <div>
                                    <div className="font-medium">Student</div>
                                    <div>{currentStudentLabel}</div>
                                </div>

                                {isGroup && (
                                    <div>
                                        <div className="font-medium">Group Name</div>
                                        <div>{groupName || (groupId != null ? `Group ${groupId}` : "-")}</div>
                                    </div>
                                )}
                            </div>


                            <div>
                                <div className="flex items-center justify-between">
                                    <div className="font-medium">Total Points</div>
                                    <button className="text-xs underline text-gray-700" onClick={() => setShowGradeModal(true)}>Edit</button>
                                </div>
                                <div>
                                    {savedGrade != null
                                        ? `${formatScore(savedGrade)} / ${formatScore(fullMark)} pts`
                                        : `- / ${formatScore(fullMark)} pts`}
                                </div>
                                <div>
                                    <div className="font-medium">Submit time</div>
                                    <div>{submittedAt ? formatShortDateTime(submittedAt) : "-"}</div>
                                </div>

                                {currentSub?.late && (
                                    <div>
                                        <div className="font-medium">Late Submit time</div>
                                        <div>{formatLateDuration(currentSub?.lateTime)}</div>
                                    </div>
                                )}
                            </div>
                            {/* Student's written answer (rendered with LaTeX) */}
                            <div className="mt-4">
                                <div className="flex items-center gap-2 mb-2">
                                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                        Student Answer (supports LATEX)
                                    </span>
                                    <div className="flex-1 border-b border-gray-200"></div>
                                </div>

                                <div className="w-full min-h-[50px] max-h-64 text-sm bg-white border border-gray-300 rounded-xl p-4 shadow whitespace-pre-wrap break-words text-gray-700 overflow-y-auto overflow-x-auto">
                                    <MathJaxContext version={3} config={mathJaxConfig}>
                                        <MathJax dynamic>
                                            {studentAnswer?.trim()
                                                ? studentAnswer
                                                : "No written response submitted."}
                                        </MathJax>
                                    </MathJaxContext>
                                </div>
                            </div>
                        </div>

                    </aside>

                    {/* CHANGES MADE BY RAJ FOR FEEDBACK SECTION START*/}
                    <MathJaxContext
                        version={3}
                        config={{
                            tex: {
                                inlineMath: [["$", "$"], ["\\(", "\\)"]],
                                displayMath: [["$$", "$$"], ["\\[", "\\]"]]
                            },
                            chtml: {
                                displayAlign: "left",
                                linebreaks: { automatic: true }
                            }
                        }}
                    >
                        <div className="flex flex-col gap-3">
                            <div className="flex items-center gap-2 mt-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Feedback (supports LATEX)
                                </span>
                                <div className="flex-1 border-b border-gray-200"></div>
                            </div>

                            {/* Editable Textarea */}
                            <textarea
                                value={feedback}
                                onChange={(e) => setFeedback(e.target.value)}
                                rows={5}
                                className="w-full outline-none text-sm resize-none bg-white border border-gray-300 rounded-xl p-4 shadow"
                                placeholder="Provide comments specific to this submission. Supports $LaTeX$"
                            />

                            {/* FIXED LaTeX Preview Section */}
                            <div className="flex items-center gap-2 mt-2">
                                <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                                    Preview (Rendered LaTeX)
                                </span>
                                <div className="flex-1 border-b border-gray-200"></div>
                            </div>
                            <div className="p-4 bg-gray-50 border border-gray-200 rounded-xl text-sm whitespace-pre-wrap break-words min-h-20 max-h-64 overflow-y-auto overflow-x-auto">
                                <MathJax dynamic>{feedback}</MathJax>
                            </div>

                            <div className="flex justify-end">
                                <button
                                    onClick={async () => {
                                        await saveFeedbackIfChanged();
                                        alert("Feedback saved.");
                                    }}
                                    className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-500 text-sm w-fit self-start"
                                >
                                    Save Comment
                                </button>
                            </div>
                        </div>
                    </MathJaxContext>
                </div>

                {/* CHANGES MADE BY RAJ END*/}

            </div>

            {showGradeModal && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 w-[360px] shadow">
                        <div className="text-lg font-semibold mb-3">Edit Grade</div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <label className="w-24 text-sm text-gray-600">Grade</label>
                                <input className="flex-1 border rounded px-2 py-1 text-sm" value={gradeInput} onChange={(e) => setGradeInput(e.target.value)} placeholder="e.g. 88 or 99.5" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button className="px-3 py-1 rounded bg-gray-100" onClick={() => setShowGradeModal(false)}>Cancel</button>
                            <button className="px-3 py-1 rounded bg-indigo-600 text-white" onClick={saveGrade}>Save</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssignmentSubmissionDetailTeacher;
