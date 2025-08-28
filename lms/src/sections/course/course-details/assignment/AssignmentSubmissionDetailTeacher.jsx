import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";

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
        } catch { return ""; }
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
        } catch { return ""; }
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

const looksLikePdf = (f) => {
    const name = (f?.name || "").toLowerCase();
    const mime = (f?.mime || "").toLowerCase();
    return name.endsWith(".pdf") || mime.includes("application/pdf");
};

const AssignmentSubmissionDetailTeacher = () => {
    const navigate = useNavigate();
    const { courseId, assignmentId } = useParams();
    const location = useLocation();
    const { user } = useAuth();

    const assignmentTitle =
        location.state?.title || location.state?.assignmentTitle || "Assignment";

    const incoming = Array.isArray(location.state?.files) ? location.state.files : [];

    const files = useMemo(() => {
        if (!incoming.length) return [];
        return incoming.map((b, i) => ({
            id: b.id ?? `f${i}`,
            name: b.name || `file-${i + 1}`,
            content: b.content ?? b.blob ?? b.url ?? b.src ?? null,
            mime: b.mime || "",
            type: b.type || "file",
        }));
    }, [incoming]);

    const [selIdx, setSelIdx] = useState(0);
    const selected = files[selIdx];

    const [previewUrl, setPreviewUrl] = useState("");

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
            setPreviewUrl((prev) => {
                if (prev) URL.revokeObjectURL(prev);
                return "";
            });
        };
    }, [selected, user?.accessToken]);

    const [score, setScore] = useState(null);
    const [maxScore, setMaxScore] = useState(null);
    const [showScoreModal, setShowScoreModal] = useState(false);

    const openScoreModal = () => setShowScoreModal(true);
    const closeScoreModal = () => setShowScoreModal(false);
    const saveScore = () => {
        const s = Number.isFinite(Number(score)) ? Number(score) : null;
        const m = Number.isFinite(Number(maxScore)) ? Number(maxScore) : null;
        setScore(s);
        setMaxScore(m);
        closeScoreModal();
    };

    const handleDownload = async () => {
        if (!selected || !looksLikePdf(selected)) return;
        const url = await toPdfBlobUrl(selected, user?.accessToken);
        const a = document.createElement('a');
        a.href = url;
        a.download = selected.name || 'submission.pdf';
        a.click();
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
                    onClick={() => alert('Publish (placeholder)')}
                >
                    Publish
                </button>
            </div>

            <div className="grid grid-cols-[1fr_320px] gap-6">
                <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-2">
                        <div className="relative">
                            <label className="text-sm text-gray-600 mr-2">Preview File</label>
                            <select
                                className="border rounded px-3 py-2 text-sm"
                                value={selIdx}
                                onChange={(e) => setSelIdx(Number(e.target.value))}
                            >
                                {files.length ? (
                                    files.map((f, i) => (
                                        <option key={f.id} value={i}>{f.name}</option>
                                    ))
                                ) : (
                                    <option value={-1}>No files</option>
                                )}
                            </select>
                        </div>

                        <button
                            className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                            onClick={handleDownload}
                            disabled={!selected || !looksLikePdf(selected)}
                            title={(!selected || !looksLikePdf(selected)) ? 'Only PDF can be downloaded' : 'Download'}
                        >
                            Download
                        </button>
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
                            <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-500 text-sm">
                                Only PDF review is supported.
                            </div>
                        )
                    ) : (
                        <div className="w-full h-[640px] rounded bg-white flex items-center justify-center text-gray-400">
                            No file selected
                        </div>
                    )}

                    <div className="flex items-center justify-between mt-3">
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-600 text-sm"
                            onClick={() => alert('Previous Student (placeholder)')}
                        >
                            ‹ Previous Student
                        </button>
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-sm"
                            onClick={() => alert('Next Student (placeholder)')}
                        >
                            Next Student ›
                        </button>
                    </div>
                </div>

                <aside className="rounded-2xl p-4" style={{ backgroundColor: '#E2E8F0' }}>
                    <div className="flex items-start justify-between mb-2">
                        <div className="font-semibold text-gray-800 break-words">{assignmentTitle}</div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                            Ungraded
                        </span>
                    </div>

                    <div className="text-sm text-gray-700 space-y-4 mt-4">
                        <div>
                            <div className="font-medium">Student</div>
                            <div>Student Name</div>
                        </div>
                        <div>
                            <div className="font-medium">Total Points</div>
                            <button
                                className="underline text-indigo-700"
                                onClick={openScoreModal}
                                title="Click to edit score"
                            >
                                {Number.isFinite(score) && Number.isFinite(maxScore)
                                    ? `${score} / ${maxScore} pts`
                                    : '- / - pts'}
                            </button>
                        </div>
                    </div>
                </aside>
            </div>

            {showScoreModal && (
                <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl p-4 w-[360px] shadow-lg">
                        <div className="text-lg font-semibold mb-3">Set Score</div>
                        <div className="space-y-3">
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Score</label>
                                <input
                                    type="number"
                                    className="w-full border rounded px-3 py-2"
                                    value={score ?? ''}
                                    onChange={(e) => setScore(e.target.value)}
                                    placeholder="e.g. 50"
                                />
                            </div>
                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Out of</label>
                                <input
                                    type="number"
                                    className="w-full border rounded px-3 py-2"
                                    value={maxScore ?? ''}
                                    onChange={(e) => setMaxScore(e.target.value)}
                                    placeholder="e.g. 100"
                                />
                            </div>
                            <div className="flex justify-end gap-2 pt-2">
                                <button className="px-3 py-2 rounded bg-gray-100" onClick={closeScoreModal}>
                                    Cancel
                                </button>
                                <button className="px-3 py-2 rounded bg-indigo-600 text-white" onClick={saveScore}>
                                    Save
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssignmentSubmissionDetailTeacher;
