import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";
import AssignmentModalStudent from "./assignmentModuleStudent";

import {
    getAssignmentSubmission,
    getContentsBySubmissionId,
    selectAllSubmissions,
    getAssignmentById,
} from "./assignment_submission_CRUD_utils";
import { normalizeCourseContentItems } from "../../add-content/course_CRUD_utils";

function pdfBlobFromBytes(bytes) {
    return new Blob([bytes], { type: "application/pdf" });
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
        const res = await fetch(c, {
            headers: token ? { Authorization: `Bearer ${token}` } : undefined,
        });
        const buf = await res.arrayBuffer();
        return URL.createObjectURL(pdfBlobFromBytes(buf));
    }
    if (typeof c === "string" && c.trim().startsWith("JVBERi0")) {
        try {
            const bin = atob(c.trim());
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            return URL.createObjectURL(pdfBlobFromBytes(bytes));
        } catch {
            return "";
        }
    }
    if (typeof c === "string" && c.startsWith("%PDF-")) {
        const bytes = new Uint8Array(c.length);
        for (let i = 0; i < c.length; i++) bytes[i] = c.charCodeAt(i) & 0xff;
        return URL.createObjectURL(pdfBlobFromBytes(bytes));
    }
    if (typeof c === "string") {
        const enc = new TextEncoder();
        return URL.createObjectURL(pdfBlobFromBytes(enc.encode(c)));
    }
    return "";
}

function mimeFromDataUrl(s) {
    const m = /^data:([^;]+)/i.exec(s);
    return m ? m[1] : "application/octet-stream";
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
            const res = await fetch(c, {
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });
            const blob = await res.blob();
            return URL.createObjectURL(blob);
        } catch {
            return c;
        }
    }
    if (typeof c === "string" && c.trim().startsWith("JVBERi0")) {
        const bin = atob(c.trim());
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    }
    if (typeof c === "string" && c.startsWith("%PDF-")) {
        const bytes = new Uint8Array(c.length);
        for (let i = 0; i < c.length; i++) bytes[i] = c.charCodeAt(i) & 0xff;
        return URL.createObjectURL(new Blob([bytes], { type: "application/pdf" }));
    }
    if (typeof c === "string") {
        const enc = new TextEncoder();
        return URL.createObjectURL(new Blob([enc.encode(c)], { type: "application/octet-stream" }));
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
                        name: b.name || `file-${i + 1}`,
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
            name: b.name || `file-${i + 1}`,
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

    useEffect(() => {
        if (!user?.id || !assignmentId) return;
        (async () => {
            try {
                const a = await getAssignmentById(Number(assignmentId), user.accessToken);
                console.log("[Student] assignment raw:", a);
                console.log(
                    "[Student] assignment.gradePublish raw =", a?.gradePublish,
                    "parsed =", toBool(a?.gradePublish)
                );

                setIsPublished(toBool(a?.gradePublish));
                if (typeof a?.highestGrade === "number") setMaxPoints(a.highestGrade);

                const list = await selectAllSubmissions(
                    { assignmentId: Number(assignmentId), final: true },
                    user.accessToken
                );
                console.log("[Student] selectAll(final) len =", Array.isArray(list) ? list.length : 0);
                const mine = Array.isArray(list)
                    ? list.find((x) => Number(x.studentId) === Number(user.id))
                    : null;
                console.log("[Student] my submission =", mine);

                if (toBool(a?.gradePublish) && typeof mine?.grade === "number") {
                    setMyGrade(mine.grade);
                } else {
                    setMyGrade(null);
                }
            } catch (e) {
                console.warn("student detail load failed:", e);
                setIsPublished(false);
                setMyGrade(null);
            }
        })();
    }, [assignmentId, user?.id, user?.accessToken]);


    useEffect(() => {
        let cancelled = false;
        (async () => {
            if (!assignmentId || !user?.id) return;

            const meta = await getAssignmentById(Number(assignmentId), user?.accessToken);
            console.log("[Student] assignment meta:", meta);

            const published =
                meta?.gradePublish === true ||
                meta?.gradePublish === 1 ||
                meta?.gradePublish === "true";
            if (!cancelled) {
                setGradePublished(!!published);
                setMaxGrade(
                    typeof meta?.highestGrade === "number" ? meta.highestGrade : meta?.highestGrade ?? null
                );
            }

            if (published) {
                const list = await selectAllSubmissions(
                    { assignmentId: Number(assignmentId), final: true },
                    user?.accessToken
                );
                console.log("[Student] selectAll(final) len =", list?.length);
                const mine = Array.isArray(list)
                    ? list.find(r => Number(r.studentId) === Number(user.id))
                    : null;
                console.log("[Student] my submission =", mine);
                if (!cancelled) {
                    setMyGrade(typeof mine?.grade === "number" ? mine.grade : null);
                }
            } else {
                if (!cancelled) setMyGrade(null);
            }
        })();
        return () => { cancelled = true; };
    }, [assignmentId, user?.id, user?.accessToken]);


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
            return;
        }
        (async () => {
            try {
                const list = await getAssignmentSubmission(Number(assignmentId), user.id, user.accessToken);
                setHasSubmitted(Array.isArray(list) && list.length > 0);
            } catch {
                setHasSubmitted(false);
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
                                    PDF preview not supported.&nbsp;
                                    <a className="underline" href={previewUrl} target="_blank" rel="noreferrer">
                                        Open in new tab
                                    </a>
                                </div>
                            </object>
                        ) : (
                            <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-500 text-sm text-center px-4">
                                Only PDF review is supported.
                                {downloadUrl && (
                                    <>
                                        &nbsp;
                                        <a
                                            className="underline"
                                            href={downloadUrl}
                                            target="_blank"
                                            rel="noreferrer"
                                            title="Open original file"
                                        >
                                            Open original in a new tab
                                        </a>
                                    </>
                                )}
                            </div>
                        )
                    ) : (
                        <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-400">
                            No file selected
                        </div>
                    )}
                </div>

                <aside className="rounded-2xl p-4" style={{ backgroundColor: "#E2E8F0" }}>
                    <div className="flex items-start justify-between mb-2">
                        <div className="font-semibold text-gray-800 break-words">{assignmentTitle}</div>
                        <span
                            className={`text-[11px] px-2 py-0.5 rounded-full ${gradePublished ? "bg-green-200 text-green-800" : "bg-gray-200 text-gray-700"
                                }`}
                        >
                            {gradePublished ? "Graded" : "Ungraded"}
                        </span>

                    </div>

                    <div className="text-sm text-gray-700 space-y-4 mt-4">
                        <div>
                            <div className="font-medium">Student</div>
                            <div>{user?.name || "Student"}</div>
                        </div>
                        <div>
                            <div className="font-medium">Total Points</div>
                            <div>
                                {gradePublished
                                    ? (myGrade != null
                                        ? `${myGrade} / ${maxGrade ?? "-"} pts`
                                        : `- / ${maxGrade ?? "-"} pts`)
                                    : "-"}
                            </div>
                        </div>

                    </div>
                </aside>
            </div>

            {user?.level === "STUDENT" && (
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
                />
            )}
        </div>
    );
};

export default AssignmentSubmissionDetail;
