import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";
import AssignmentModalStudent from "./assignmentModuleStudent";

import {
    getAssignmentSubmission,
    getContentsBySubmissionId,
    selectAllSubmissions,
    getAssignmentById,
    getAssignmentFinalByUser,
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

} from "./assignment_submission_CRUD_utils";
import { normalizeCourseContentItems } from "../../add-content/course_CRUD_utils";



//keep 99.99 as grade, but display 100.00 as 100
const fmtScore = (n) => {
    const num = Number(n);
    if (!Number.isFinite(num)) return "-";
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(num);
};

function pdfBlobFromBytes(bytes) {
    return new Blob([bytes], { type: "application/pdf" });
}

function mimeFromDataUrl(s) {
    const m = /^data:([^;]+)/i.exec(s);
    return m ? m[1] : "application/octet-stream";
}

function buildAuthHeaders(token) {
    return token ? { token: token, Authorization: `Bearer ${token}` } : undefined;
}

async function toPdfBlobUrl(item, token) {
    if (!item) return "";
    const c = item?.content ?? item?.blob ?? item?.src ?? item?.url ?? item ?? null;

    if (c instanceof Blob || c instanceof File) {
        const buf = await c.arrayBuffer();
        return URL.createObjectURL(pdfBlobFromBytes(buf));
    }
    if (c instanceof ArrayBuffer || ArrayBuffer.isView(c)) {
        const buf = c instanceof ArrayBuffer ? c : c.buffer;
        return URL.createObjectURL(pdfBlobFromBytes(buf));
    }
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
    if (typeof c === "string" && /^https?:\/\//i.test(c)) {
        try {
            const res = await fetch(c, { headers: buildAuthHeaders(token) });
            const blob = await res.blob();
            return URL.createObjectURL(new Blob([await blob.arrayBuffer()], { type: "application/pdf" }));
        } catch {
            return "";
        }
    }
    if (typeof c === "string" && c.trim().startsWith("JVBERi0")) {
        const bin = atob(c.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return URL.createObjectURL(pdfBlobFromBytes(bytes));
    }
    if (typeof c === "string" && c.startsWith("%PDF-")) {
        const bytes = new Uint8Array(c.length);
        for (let i = 0; i < c.length; i++) bytes[i] = c.charCodeAt(i) & 0xff;
        return URL.createObjectURL(pdfBlobFromBytes(bytes));
    }
    return "";
}

async function toAnyBlobUrl(item, token) {
    if (!item) return "";
    const c = item?.content ?? item?.blob ?? item?.src ?? item?.url ?? item ?? null;

    if (c instanceof Blob || c instanceof File) {
        const buf = await c.arrayBuffer();
        return URL.createObjectURL(new Blob([buf], { type: c.type || "application/octet-stream" }));
    }
    if (c instanceof ArrayBuffer || ArrayBuffer.isView(c)) {
        const buf = c instanceof ArrayBuffer ? c : c.buffer;
        return URL.createObjectURL(new Blob([buf], { type: "application/octet-stream" }));
    }
    if (typeof c === "string" && c.startsWith("data:")) {
        const base64 = c.split(",")[1] || "";
        const mime = mimeFromDataUrl(c);
        try {
            const bin = atob(base64);
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return URL.createObjectURL(new Blob([bytes], { type: mime }));
        } catch {
            return "";
        }
    }
    if (typeof c === "string" && /^https?:\/\//i.test(c)) {
        try {
            const res = await fetch(c, { headers: buildAuthHeaders(token) });
            const blob = await res.blob();
            return URL.createObjectURL(blob);
        } catch {
            return c;
        }
    }
    if (typeof c === "string" && (c.startsWith("%PDF-") || c.trim().startsWith("JVBERi0"))) {
        return toPdfBlobUrl({ content: c }, token);
    }
    return "";
}


const looksLikePdf = (f) => {
    const name = (f?.name || "").toLowerCase();
    const mime = (f?.mime || "").toLowerCase();
    return name.endsWith(".pdf") || mime.includes("application/pdf");
};

function toBool(v) {
    if (typeof v === "boolean") return v;
    if (typeof v === "number") return v === 1;
    if (typeof v === "string") return ["true", "1", "yes", "y", "on"].includes(v.toLowerCase());
    return false;
}

const AssignmentSubmissionDetail = () => {
    const navigate = useNavigate();
    const { courseId, assignmentId } = useParams();
    const location = useLocation();
    const { user } = useAuth();

    const assignmentTitle =
        location.state?.title || location.state?.assignmentTitle || "Assignment";

    const incoming = Array.isArray(location.state?.files) ? location.state.files : [];

    const [autoFiles, setAutoFiles] = useState([]);




    useEffect(() => {
        if (incoming.length || !user?.id) return;
        (async () => {
            try {
                const list = await getAssignmentSubmission(Number(assignmentId), user.id, user.accessToken);
                const latest =
                    (Array.isArray(list) ? [...list] : [])
                        .sort(
                            (a, b) =>
                                new Date(a.updatedAt || a.createdAt || 0) -
                                new Date(b.updatedAt || b.createdAt || 0)
                        )
                        .pop() || null;
                if (!latest?.id) {
                    setAutoFiles([]);
                    return;
                }
                const raw = await getContentsBySubmissionId(latest.id, user.accessToken);
                const normalized = await normalizeCourseContentItems(raw, user.accessToken);
                const filesToPreview = (normalized || [])
                    .filter((b) => (b?.type || "").toLowerCase() === "file")
                    .map((b, i) => ({
                        id: b.id ?? `f${i}`,
                        name: ensureDownloadName({
                            name: b.name,
                            mime: b.mime,
                            url: b.url || b.src,
                            originalName: b.originalName || b.originName || b.fileName || b.filename,
                        }),

                        content: b.content ?? b.blob ?? b.url ?? b.src ?? null,
                        mime: b.mime || "",
                        type: "file",
                    }));
                setAutoFiles(filesToPreview);
            } catch (e) {
                console.warn("auto load latest submission failed:", e);
                setAutoFiles([]);
            }
        })();
    }, [incoming.length, assignmentId, user?.id, user?.accessToken]);

    const files = useMemo(() => {
        const src = incoming.length ? incoming : autoFiles;
        return (src || []).map((b, i) => ({
            id: b.id ?? `f${i}`,
            name: ensureDownloadName({
                name: b.name,
                mime: b.mime,
                url: b.url || b.src,
                originalName: b.originalName || b.originName || b.fileName || b.filename,
            }),

            content: b.content ?? b.blob ?? b.url ?? b.src ?? null,
            mime: b.mime || "",
            type: b.type || "file",
        }));
    }, [incoming, autoFiles]);

    const [menuOpen, setMenuOpen] = useState(false);
    const [selIdx, setSelIdx] = useState(0);
    const selected = files[selIdx];

    const [previewUrl, setPreviewUrl] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");

    const [gradePublished, setGradePublished] = useState(false);
    const [myGrade, setMyGrade] = useState(null);
    const [maxGrade, setMaxGrade] = useState(null);
    const [isGraded, setIsGraded] = useState(false);

    const [lastSubmitAt, setLastSubmitAt] = useState(null);
    const [lastLateInfo, setLastLateInfo] = useState({ late: false, lateTime: null });

    const [isGroup, setIsGroup] = useState(false);
    const [showGroup, setShowGroup] = useState(false);
    const [groupId, setGroupId] = useState(null);
    const [groupName, setGroupName] = useState(null);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!assignmentId || !user?.id || !user?.accessToken) return;

            const meta = await getAssignmentById(Number(assignmentId), user.accessToken).catch(() => null);
            const groupFlag = isGroupFromMeta(meta);
            setIsGroup(groupFlag);

            if (groupFlag) {
                const gid = await getGroupIdForUser(Number(assignmentId), Number(user.id), user.accessToken).catch(() => null);
                if (cancelled) return;
                setGroupId(gid);

                if (gid != null) {
                    const name = await getGroupNameByGroupingId(gid, user.accessToken).catch(() => null);
                    if (!cancelled) setGroupName(name);
                } else {
                    setGroupName(null);
                }
            } else {
                setGroupId(null);
                setGroupName(null);
            }
        })();
        return () => { cancelled = true; };
    }, [assignmentId, user?.id, user?.accessToken]);


    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!isGroup || groupId == null) { setGroupName(null); return; }
            const name = await getGroupingNameById(Number(groupId), user?.accessToken);
            if (!cancelled) setGroupName(name);
        })();
        return () => { cancelled = true; };
    }, [isGroup, groupId, user?.accessToken]);

    useEffect(() => {
        if (!user?.id || !assignmentId) return;
        let cancelled = false;

        (async () => {
            try {
                const meta = await getAssignmentById(Number(assignmentId), user.accessToken);
                //console.log("[Student] assignment meta:", meta);

                const published = toBool(meta?.gradePublish);
                const groupFlag = (meta?.group === true) || (String(meta?.group).toLowerCase() === "true") || (meta?.group === 1);
                setIsGroup(groupFlag);
                setShowGroup(groupFlag);
                if (!cancelled) {
                    setGradePublished(published);
                    const fm = Number(meta?.fullMark);
                    const hg = Number(meta?.highestGrade);
                    const max = Number.isFinite(fm)
                        ? fm
                        : (Number.isFinite(hg) ? hg : null);
                    setMaxGrade(max);
                }
                if (groupFlag) {
                    const name = await getGroupNameForUser(
                        Number(assignmentId),
                        Number(user.id),
                        user.accessToken
                    );
                    if (!cancelled) setGroupName(name);
                } else {
                    if (!cancelled) setGroupName(null);
                }

                const finalRec = await getAssignmentFinalByUser(
                    Number(assignmentId),
                    Number(user.id),
                    user.accessToken,
                    groupFlag
                );
                if (!cancelled && finalRec) {
                    setIsGraded(finalRec.status === "graded");
                    setMyGrade(typeof finalRec.grade === "number" ? finalRec.grade : null);
                    setLastSubmitAt(finalRec.date || finalRec.updatedAt || finalRec.createdAt || null);
                    setLastLateInfo({ late: !!finalRec.late, lateTime: finalRec.lateTime || null });
                    if (groupFlag && (groupId == null)) {
                        const gid = pickGroupId(finalRec);
                        if (gid != null) setGroupId(gid);
                    }
                }
            } catch (e) {
                console.warn("[Student] load meta/grade failed:", e);
                if (!cancelled) {
                    setGradePublished(false);
                    setMyGrade(null);
                }
            }
        })();

        return () => { cancelled = true; };
    }, [assignmentId, user?.id, user?.accessToken, groupId]);


    useEffect(() => {
        let alive = true;
        (async () => {
            setPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return ""; });
            if (!selected || !looksLikePdf(selected)) return;
            const url = await toPdfBlobUrl(selected, user?.accessToken);
            if (alive) setPreviewUrl(url);
        })();
        return () => {
            alive = false;
            setPreviewUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return ""; });
        };
    }, [selected, user?.accessToken]);

    useEffect(() => {
        let alive = true;
        (async () => {
            setDownloadUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return ""; });
            if (!selected) return;
            const url = await toAnyBlobUrl(selected, user?.accessToken);
            if (alive) setDownloadUrl(url);
        })();
        return () => {
            alive = false;
            setDownloadUrl((prev) => { if (prev) URL.revokeObjectURL(prev); return ""; });
        };
    }, [selected, user?.accessToken]);

    const [hasSubmitted, setHasSubmitted] = useState(false);
    const [showStudentModal, setShowStudentModal] = useState(false);
    useEffect(() => {
        if (user?.level !== "STUDENT" || !assignmentId) {
            setHasSubmitted(false);
            setLastSubmitAt(null);
            setLastLateInfo({ late: false, lateTime: null });
            setGroupId(null);
            return;
        }
        (async () => {
            try {
                const list = await getAssignmentSubmission(Number(assignmentId), user.id, user.accessToken);
                const arr = Array.isArray(list) ? list : [];
                setHasSubmitted(arr.length > 0);

                const sorted = [...arr].sort((a, b) => {
                    const ad = parseApiDate(a?.date || a?.updatedAt || a?.createdAt || 0) ?? 0;
                    const bd = parseApiDate(b?.date || b?.updatedAt || b?.createdAt || 0) ?? 0;
                    return ad - bd;
                });
                const latest = sorted[sorted.length - 1] || null;
                setLastSubmitAt(latest?.date || latest?.updatedAt || latest?.createdAt || null);
                setLastLateInfo({ late: !!latest?.late, lateTime: latest?.lateTime || null });
                const gidFromMySub = pickGroupId(latest);
                if (gidFromMySub != null) setGroupId(gidFromMySub);
            } catch {
                setHasSubmitted(false);
                setLastSubmitAt(null);
                setLastLateInfo({ late: false, lateTime: null });
                setGroupId(null);
            }
        })();
    }, [assignmentId, user]);


    const openSubmitModal = () => setShowStudentModal(true);
    const closeSubmitModal = () => setShowStudentModal(false);
    const handleStudentSaved = () => {
        setHasSubmitted(true);
        closeSubmitModal();
    };

    return (
        <div className="w-full min-h-screen p-4">
            <div className="flex items-center justify-between mb-3">
                <button
                    onClick={() => navigate(-1)}
                    className="rounded-lg px-3 py-2 bg-gray-100 hover:bg-gray-200"
                    aria-label="Back"
                >
                    ←
                </button>

                {user?.level === "STUDENT" && (
                    <button
                        className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-500 text-sm"
                        onClick={openSubmitModal}
                    >
                        {hasSubmitted ? "Resubmit" : "Submit"}
                    </button>
                )}
            </div>

            <div className="grid grid-cols-[1fr_320px] gap-6">
                <div>
                    <div className="relative mb-2">
                        <button
                            onClick={() => setMenuOpen((v) => !v)}
                            className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                        >
                            Preview File
                        </button>
                        {menuOpen && (
                            <div className="absolute z-10 mt-2 w-64 bg-white border rounded shadow-lg">
                                <div className="max-h-60 overflow-auto py-1">
                                    {files.length ? (
                                        files.map((f, i) => (
                                            <div
                                                key={f.id}
                                                className={`px-3 py-2 text-sm cursor-pointer hover:bg-gray-100 ${i === selIdx ? "bg-gray-50" : ""
                                                    }`}
                                                onClick={() => {
                                                    setSelIdx(i);
                                                    setMenuOpen(false);
                                                }}
                                            >
                                                {f.name}
                                            </div>
                                        ))
                                    ) : (
                                        <div className="px-3 py-3 text-sm text-gray-500">No files</div>
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    {selected ? (
                        looksLikePdf(selected) && previewUrl ? (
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
                            <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-500 text-sm text-center px-4">
                                Only PDF review is supported.
                            </div>
                        )
                    ) : (
                        <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-400">
                            No file selected
                        </div>
                    )}
                    {selected && downloadUrl && (
                        <div className="mt-2 flex items-center gap-4 text-sm">
                            <a
                                className="underline"
                                href={downloadUrl}
                                download={ensureDownloadName(selected)}
                                title={`Download ${ensureDownloadName(selected)}`}
                            >
                                Download {ensureDownloadName(selected)}
                            </a>
                        </div>
                    )}

                </div>

                <aside className="rounded-2xl p-4" style={{ backgroundColor: "#E2E8F0" }}>
                    <div className="flex items-start justify-between mb-2">
                        <div className="font-semibold text-gray-800 break-words">{assignmentTitle}</div>
                        {(() => {
                            const showAsGraded = gradePublished && isGraded;
                            return (
                                <span
                                    className={`text-[11px] px-2 py-0.5 rounded-full ${showAsGraded ? "bg-green-200 text-green-800" : "bg-gray-200 text-gray-700"
                                        }`}
                                >
                                    {showAsGraded ? "Graded" : "Ungraded"}
                                </span>
                            );
                        })()}

                    </div>

                    <div className="text-sm text-gray-700 space-y-4 mt-4">
                        <div className={`grid ${showGroup ? "grid-cols-2" : "grid-cols-1"} gap-x-6`}>
                            <div>
                                <div className="font-medium">Student</div>
                                <div>{user?.name || "Student"}</div>
                            </div>

                            {isGroup && (
                                <div>
                                    <div className="font-medium">Group Name</div>
                                    <div>{groupName || (groupId != null ? `Group ${groupId}` : "-")}</div>
                                </div>
                            )}
                        </div>

                        <div>
                            <div className="font-medium">Total Points</div>
                            <div>
                                {gradePublished
                                    ? (isGraded && myGrade != null
                                        ? `${fmtScore(myGrade)} / ${fmtScore(maxGrade)} pts`
                                        : `- / ${fmtScore(maxGrade)} pts`)
                                    : "-"}
                            </div>
                            <div>
                                <div className="font-medium">Submit time</div>
                                <div>{lastSubmitAt ? formatShortDateTime(lastSubmitAt) : "-"}</div>
                            </div>

                            {lastLateInfo.late && (
                                <div>
                                    <div className="font-medium">Late Submit time</div>
                                    <div>{formatLateDuration(lastLateInfo.lateTime)}</div>
                                </div>
                            )}

                        </div>

                    </div>
                </aside>
            </div>

            {
                user?.level === "STUDENT" && (
                    <AssignmentModalStudent
                        isOpen={showStudentModal}
                        onClose={closeSubmitModal}
                        onSave={handleStudentSaved}
                        initialDetails={{
                            id: Number(assignmentId) || assignmentId,
                            title: assignmentTitle,
                            type: "assignment",
                            contents: [],
                        }}
                        isCourseInfo={false}
                        isViewMode={false}
                        courseId={courseId}
                        isGroup={isGroup}
                    />
                )
            }
        </div >
    );
};

export default AssignmentSubmissionDetail;