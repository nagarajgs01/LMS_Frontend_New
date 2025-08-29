import React, { useEffect, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";
import {
    selectAllSubmissions,
    updateSubmissionGrade,
    updateAssignmentPublish,
    getContentsBySubmissionId,
} from "./assignment_submission_CRUD_utils";
import { normalizeCourseContentItems } from "../../add-content/course_CRUD_utils";
import { ASSIGNMENT_TYPES } from "../../add-content/assignment/assignment_CRUD_utils";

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
        try {
            const res = await fetch(c, {
                headers: token ? { Authorization: `Bearer ${token}` } : undefined,
            });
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

const AssignmentSubmissionDetailTeacher = () => {
    const navigate = useNavigate();
    const { assignmentId } = useParams();
    const { state } = useLocation();
    const { user } = useAuth();

    const assignmentTitle = state?.title || "Assignment";

    const [subs, setSubs] = useState([]);
    const [stuIdx, setStuIdx] = useState(0);
    const currentSub = subs[stuIdx] || null;

    const [files, setFiles] = useState([]);
    const [selIdx, setSelIdx] = useState(0);
    const selected = files[selIdx];

    const [previewUrl, setPreviewUrl] = useState("");
    const [downloadUrl, setDownloadUrl] = useState("");

    const [showGradeModal, setShowGradeModal] = useState(false);
    const [gradeInput, setGradeInput] = useState("");
    const [totalInput, setTotalInput] = useState("");
    const [savedGrade, setSavedGrade] = useState(null);
    const [savedTotal, setSavedTotal] = useState("");

    useEffect(() => {
        let cancelled = false;
        (async () => {
            try {
                const list = await selectAllSubmissions(
                    { assignmentId: Number(assignmentId), final: true },
                    user?.accessToken
                );
                console.log("selectAllSubmissions data:", list);
                if (cancelled) return;
                setSubs(Array.isArray(list) ? list : []);
                setStuIdx(0);
            } catch (e) {
                console.warn("selectAll failed:", e);
                if (!cancelled) setSubs([]);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [assignmentId, user?.accessToken]);

    useEffect(() => {
        let cancelled = false;
        (async () => {
            setFiles([]);
            setSelIdx(0);
            setPreviewUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return "";
            });
            setDownloadUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return "";
            });

            if (!currentSub?.id) return;
            try {
                const raw = await getContentsBySubmissionId(currentSub.id, user?.accessToken);
                const normalized = await normalizeCourseContentItems(raw, user?.accessToken);

                const allowedTypes = new Set(
                    ["file", ...ASSIGNMENT_TYPES.map((t) => (t || "").toLowerCase())]
                );
                const isFileLike = (t = "") => allowedTypes.has((t || "").toLowerCase());

                const fileItems = (normalized || []).filter((b) => isFileLike(b?.type));



                if (cancelled) return;
                setFiles(
                    fileItems.map((b, i) => ({
                        id: b.id ?? `f${i}`,
                        name: b.name || `file-${i + 1}`,
                        content: b.content ?? b.blob ?? b.url ?? b.src ?? null,
                        mime: b.mime || "",
                        type: "file",
                    }))
                );
                setSavedGrade(typeof currentSub.grade === "number" ? currentSub.grade : null);
                setSavedTotal("");
            } catch (e) {
                console.warn("load contents failed:", e);
                if (!cancelled) setFiles([]);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [currentSub, user?.accessToken]);


    useEffect(() => {
        let alive = true;
        (async () => {
            setPreviewUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return "";
            });
            if (!selected || !looksLikePdf(selected)) return;
            const url = await toPdfBlobUrl(selected, user?.accessToken);
            if (alive) setPreviewUrl(url);
        })();
        return () => {
            alive = false;
        };
    }, [selected, user?.accessToken]);

    useEffect(() => {
        let alive = true;
        (async () => {
            setDownloadUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return "";
            });
            if (!selected) return;
            const url = await toAnyBlobUrl(selected, user?.accessToken);
            if (alive) setDownloadUrl(url);
        })();
        return () => {
            alive = false;
        };
    }, [selected, user?.accessToken]);


    const openGradeModal = () => {
        setGradeInput(savedGrade != null ? String(savedGrade) : "");
        setTotalInput(savedTotal || "100");
        setShowGradeModal(true);
    };

    const saveGrade = async () => {
        const g = Number(gradeInput);
        const t = String(totalInput).trim();
        if (Number.isNaN(g) || t === "") {
            alert("Please input a valid grade and total.");
            return;
        }
        if (!currentSub?.id || !currentSub?.studentId) {
            alert("No student selected.");
            return;
        }

        try {
            await updateSubmissionGrade(
                {
                    id: Number(currentSub.id),
                    assignmentId: Number(assignmentId),
                    studentId: Number(currentSub.studentId),
                    graderId: Number(user?.id || 0),
                    status: "graded",
                    grade: g,
                    comment: "",
                    final: true,
                },
                user?.accessToken
            );
            setSavedGrade(g);
            setSavedTotal(t);
            setShowGradeModal(false);
            setSubs((prev) => {
                const arr = [...prev];
                if (arr[stuIdx]) arr[stuIdx] = { ...arr[stuIdx], grade: g };
                return arr;
            });
            alert("Saved.");
        } catch (e) {
            console.error("save grade failed:", e);
            alert(`Save failed.\n${e?.message || ""}`);
        }
    };

    const onPublish = async () => {
        try {
            await updateAssignmentPublish(assignmentId, true, user?.accessToken);
            alert("Published.");
        } catch (e) {
            console.warn(e);
            alert("Publish failed.\n" + (e?.message || ""));
        }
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

                <button
                    className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-500 text-sm"
                    onClick={onPublish}
                >
                    Publish
                </button>
            </div>

            <div className="grid grid-cols-[1fr_320px] gap-6">
                <div>
                    <div className="relative mb-2">
                        <label className="text-sm text-gray-600 mr-2">Preview File</label>
                        <select
                            className="border rounded px-3 py-2 text-sm min-w-[240px]"
                            value={selIdx}
                            onChange={(e) => setSelIdx(Number(e.target.value))}
                        >
                            {files.length ? (
                                files.map((f, i) => (
                                    <option key={f.id} value={i}>
                                        {f.name}
                                    </option>
                                ))
                            ) : (
                                <option value={0}>No files</option>
                            )}
                        </select>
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
                                        <a className="underline" href={downloadUrl} target="_blank" rel="noreferrer">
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


                    <div className="flex items-center justify-between mt-3">
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-600 text-sm disabled:opacity-50"
                            onClick={() => setStuIdx((i) => Math.max(0, i - 1))}
                            disabled={stuIdx <= 0}
                        >
                            ‹ Previous Student
                        </button>
                        <div className="text-sm text-gray-500">
                            {subs.length ? `Student ${stuIdx + 1} / ${subs.length}` : "No submissions"}
                        </div>
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-sm disabled:opacity-50"
                            onClick={() => setStuIdx((i) => Math.min(subs.length - 1, i + 1))}
                            disabled={stuIdx >= subs.length - 1 || subs.length === 0}
                        >
                            Next Student ›
                        </button>
                    </div>
                </div>


                <aside className="rounded-2xl p-4" style={{ backgroundColor: "#E2E8F0" }}>
                    <div className="font-semibold text-gray-800 break-words">{assignmentTitle}</div>

                    <div className="text-sm text-gray-700 space-y-4 mt-4">
                        <div>
                            <div className="font-medium">Student</div>
                            <div>{currentSub?.studentId ? `Student #${currentSub.studentId}` : "Student"}</div>
                        </div>

                        <div>
                            <div className="flex items-center justify-between">
                                <div className="font-medium">Total Points</div>
                                <button className="text-xs underline text-gray-700" onClick={openGradeModal}>
                                    Edit
                                </button>
                            </div>
                            <div>
                                {savedGrade != null && savedTotal
                                    ? `${savedGrade} / ${savedTotal} pts`
                                    : savedGrade != null
                                        ? `${savedGrade} pts`
                                        : "- / - pts"}
                            </div>
                        </div>
                    </div>
                </aside>
            </div>


            {showGradeModal && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-4 w-[360px] shadow">
                        <div className="text-lg font-semibold mb-3">Edit Grade</div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-2">
                                <label className="w-24 text-sm text-gray-600">Grade</label>
                                <input
                                    className="flex-1 border rounded px-2 py-1 text-sm"
                                    value={gradeInput}
                                    onChange={(e) => setGradeInput(e.target.value)}
                                    placeholder="e.g. 88"
                                />
                            </div>
                            <div className="flex items-center gap-2">
                                <label className="w-24 text-sm text-gray-600">Total</label>
                                <input
                                    className="flex-1 border rounded px-2 py-1 text-sm"
                                    value={totalInput}
                                    onChange={(e) => setTotalInput(e.target.value)}
                                    placeholder="e.g. 100"
                                />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <button className="px-3 py-1 rounded bg-gray-100" onClick={() => setShowGradeModal(false)}>
                                Cancel
                            </button>
                            <button className="px-3 py-1 rounded bg-indigo-600 text-white" onClick={saveGrade}>
                                Save
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssignmentSubmissionDetailTeacher;
