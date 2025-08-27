import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";

import {
    getAssignmentSubmission,
    getContentsBySubmissionId,
} from "./assignment_submission_CRUD_utils";
import { normalizeCourseContentItems } from "../../add-content/course_CRUD_utils";

import * as pdfjsLib from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min?url";
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

function toPdfBlob(content, mime = "application/pdf") {
    if (!content) return null;
    if (content instanceof Blob) return content;

    if (typeof content === "string") {
        const base64 = content.startsWith("data:")
            ? content.split(",")[1] ?? ""
            : content;
        const bin = atob(base64);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        return new Blob([bytes], { type: mime });
    }

    if (content?.data) {
        return new Blob([new Uint8Array(content.data)], { type: mime });
    }

    if (content instanceof ArrayBuffer || ArrayBuffer.isView(content)) {
        return new Blob([content], { type: mime });
    }
    return null;
}

const AssignmentSubmissionDetail = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { assignmentId } = useParams();
    const location = useLocation();

    const assignmentTitle =
        location.state?.title || location.state?.assignmentTitle || "Assignment";

    const [rawFiles, setRawFiles] = useState([]);
    const [loadingFiles, setLoadingFiles] = useState(false);

    useEffect(() => {
        let cancelled = false;

        async function fetchSubmissionFiles() {
            if (!user?.id || !user?.accessToken || !assignmentId) return;

            setLoadingFiles(true);
            try {
                const submissionArr = await getAssignmentSubmission(
                    assignmentId,
                    user.id,
                    user.accessToken
                );
                const subId = submissionArr?.[0]?.id;
                if (!subId) {
                    if (Array.isArray(location.state?.files)) {
                        setRawFiles(location.state.files);
                    } else {
                        setRawFiles([]);
                    }
                    return;
                }

                const contents = await getContentsBySubmissionId(
                    subId,
                    user.accessToken
                );

                const normalized = await normalizeCourseContentItems(
                    contents,
                    user.accessToken
                );

                if (!cancelled) setRawFiles(Array.isArray(normalized) ? normalized : []);
            } catch (e) {
                console.warn("fetch submission files failed, fallback to state:", e);
                if (!cancelled) {
                    setRawFiles(Array.isArray(location.state?.files) ? location.state.files : []);
                }
            } finally {
                !cancelled && setLoadingFiles(false);
            }
        }

        fetchSubmissionFiles();
        return () => {
            cancelled = true;
        };
    }, [assignmentId, user?.id, user?.accessToken, location.state]);

    const files = useMemo(() => {
        return (rawFiles || [])
            .filter((b) => {
                const type = (b?.type || "").toLowerCase();
                const name = b?.name || "";
                const mime = (b?.mime || "").toLowerCase();
                return (
                    type === "file" || mime === "application/pdf" || /\.pdf$/i.test(name)
                );
            })
            .map((b, i) => ({
                id: b.id ?? `pdf-${i}`,
                name: b.name || `submission-${i + 1}.pdf`,
                blob: toPdfBlob(b.content, b.mime || "application/pdf"),
            }));
    }, [rawFiles]);

    const [selIdx, setSelIdx] = useState(0);
    const [pageNo, setPageNo] = useState(1);
    const [pageCount, setPageCount] = useState(0);
    const [loadingPdf, setLoadingPdf] = useState(false);

    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const pdfDocRef = useRef(null);
    const [containerW, setContainerW] = useState(0);

    const pageNoRef = useRef(1);
    const nudgeRef = useRef(false);
    useEffect(() => {
        pageNoRef.current = pageNo;
    }, [pageNo]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const ro = new ResizeObserver((entries) => {
            for (const e of entries) {
                setContainerW(Math.max(0, Math.floor(e.contentRect.width)));
            }
        });
        ro.observe(el);
        setContainerW(el.clientWidth || 0);
        return () => ro.disconnect();
    }, []);

    useEffect(() => {
        let cancelled = false;

        (async () => {
            const selected = files[selIdx];
            setPageNo(1);
            setPageCount(0);
            pdfDocRef.current = null;

            if (!selected?.blob) return;

            setLoadingPdf(true);
            try {
                const buf = await selected.blob.arrayBuffer();
                const doc = await pdfjsLib.getDocument({ data: buf }).promise;
                if (cancelled) return;
                pdfDocRef.current = doc;
                setPageCount(doc.numPages);

                //patch:go to second page and come back
                if (doc.numPages > 1) {
                    nudgeRef.current = true;
                    setPageNo(2);
                } else {
                    nudgeRef.current = false;
                    setPageNo(1);
                }
            } catch (e) {
                console.error("load pdf failed:", e);
            } finally {
                !cancelled && setLoadingPdf(false);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [files, selIdx]);

    useEffect(() => {
        const doc = pdfDocRef.current;
        const canvas = canvasRef.current;
        const holderW = containerW;

        if (!doc || !canvas || !holderW || pageNo < 1) return;

        (async () => {
            try {
                const page = await doc.getPage(pageNo);

                const baseViewport = page.getViewport({ scale: 1 });
                const dpr = window.devicePixelRatio || 1;

                const targetCSSWidth = holderW;
                const scale = targetCSSWidth / baseViewport.width;
                const viewport = page.getViewport({ scale });

                const ctx = canvas.getContext("2d");
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.clearRect(0, 0, canvas.width, canvas.height);

                canvas.width = Math.floor(viewport.width * dpr);
                canvas.height = Math.floor(viewport.height * dpr);
                canvas.style.width = `${Math.floor(viewport.width)}px`;
                canvas.style.height = `${Math.floor(viewport.height)}px`;

                ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

                const renderTask = page.render({ canvasContext: ctx, viewport });
                await renderTask.promise;

                if (nudgeRef.current && pageNoRef.current === 2) {
                    nudgeRef.current = false;
                    requestAnimationFrame(() => setPageNo(1));
                }
            } catch (e) {
                console.error("render page failed:", e);
            }
        })();
    }, [pageNo, containerW]);

    const selected = files[selIdx];

    const onPrev = () => setPageNo((p) => Math.max(1, p - 1));
    const onNext = () => setPageNo((p) => Math.min(pageCount || 1, p + 1));

    const handleDownloadOriginal = () => {
        if (!selected?.blob) return;
        const url = URL.createObjectURL(selected.blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = selected.name || "submission.pdf";
        a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="w-full min-h-screen p-4">
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => navigate(-1)}
                        className="rounded-lg px-3 py-2 bg-gray-100 hover:bg-gray-200"
                    >
                        ←
                    </button>

                    <label className="text-sm text-gray-600">Preview File</label>
                    <select
                        className="border rounded px-3 py-2 text-sm"
                        value={selIdx}
                        onChange={(e) => setSelIdx(Number(e.target.value))}
                        disabled={loadingFiles}
                    >
                        {files.length === 0 ? (
                            <option value={-1}>No PDF</option>
                        ) : (
                            files.map((f, i) => (
                                <option key={f.id} value={i}>
                                    {f.name}
                                </option>
                            ))
                        )}
                    </select>
                </div>

                <div className="flex items-center gap-2">
                    <button
                        className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                        onClick={() => alert("Reselect Pages (placeholder)")}
                    >
                        Reselect Pages
                    </button>
                    <button
                        className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                        onClick={handleDownloadOriginal}
                        disabled={!selected?.blob}
                    >
                        Download Original
                    </button>
                    <button
                        className="px-3 py-2 rounded bg-gray-100 hover:bg-gray-200 text-sm"
                        onClick={() => alert("Submission history (placeholder)")}
                    >
                        Submission history
                    </button>
                    {user?.level === "STUDENT" && (
                        <button
                            className="px-3 py-2 rounded bg-indigo-600 text-white hover:bg-indigo-500 text-sm"
                            onClick={() => alert("Resubmit (placeholder)")}
                        >
                            Resubmit
                        </button>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-[1fr_320px] gap-6">
                <div className="flex flex-col">
                    <div
                        ref={containerRef}
                        className="w-full rounded bg-white overflow-auto"
                        style={{ height: 640 }}
                    >
                        {loadingPdf || loadingFiles ? (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                Loading…
                            </div>
                        ) : selected?.blob ? (
                            <canvas ref={canvasRef} />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                                No preview
                            </div>
                        )}
                    </div>

                    <div className="flex items-center justify-between mt-3 text-sm text-gray-700">
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-600 disabled:opacity-50"
                            onClick={onPrev}
                            disabled={pageNo <= 1 || !pageCount}
                        >
                            ‹ Previous Page
                        </button>
                        <div>
                            Page {pageCount ? pageNo : "-"} / {pageCount || "-"}
                        </div>
                        <button
                            className="px-3 py-1 rounded bg-gray-100 text-gray-700 disabled:opacity-50"
                            onClick={onNext}
                            disabled={pageNo >= pageCount || !pageCount}
                        >
                            Next Page ›
                        </button>
                    </div>
                </div>

                <aside className="rounded-2xl p-4" style={{ backgroundColor: "#E2E8F0", height: 640 }}>
                    <div className="flex items-start justify-between mb-2">
                        <div className="font-semibold text-gray-800 break-words">{assignmentTitle}</div>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-gray-200 text-gray-700">
                            Ungraded
                        </span>
                    </div>

                    <div className="text-sm text-gray-700 space-y-4 mt-4">
                        <div>
                            <div className="font-medium">Student</div>
                            <div>{user?.name || "Student"}</div>
                        </div>
                        <div>
                            <div className="font-medium">Total Points</div>
                            <div>- / 16 pts</div>
                        </div>
                        <div>
                            <div className="font-medium">Page</div>
                            <div>{pageCount ? `${pageNo} / ${pageCount}` : "- / -"}</div>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    );
};

export default AssignmentSubmissionDetail;

