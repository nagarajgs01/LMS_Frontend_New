import React from "react";
import { FileView } from "@/types/file";

type Props = {
    files: FileView[];
    currentIndex: number;
    onChangeIndex: (next: number) => void;
    onClose: () => void;

    getFileUrl: (fileId: number) => string;

    downloadBlob: (fileId: number) => Promise<Blob>;
};

function canInlinePreview(mimeType: string, filename: string) {
    const mt = (mimeType || "").toLowerCase();
    const ext = (filename.split(".").pop() || "").toLowerCase();

    if (mt.startsWith("image/")) return true;
    if (mt === "application/pdf") return true;
    if (mt.startsWith("text/")) return true;
    if (mt === "application/json") return true;

    if (["png", "jpg", "jpeg", "gif", "webp", "bmp", "svg"].includes(ext)) return true;
    if (["pdf"].includes(ext)) return true;
    if (["txt", "md", "json", "html", "htm", "csv"].includes(ext)) return true;

    return false;
}

export const FilePreviewer: React.FC<Props> = ({
    files,
    currentIndex,
    onChangeIndex,
    onClose,
    getFileUrl,
    downloadBlob,
}) => {
    const file = files[currentIndex];
    const [objectUrl, setObjectUrl] = React.useState<string | null>(null);
    const [loading, setLoading] = React.useState(false);
    const [err, setErr] = React.useState<string | null>(null);

    const filename = file?.filename || "Unnamed file";
    const mimeType = file?.mimeType || "";

    const supported = React.useMemo(() => {
        if (!file) return false;
        return canInlinePreview(mimeType, filename);
    }, [file, mimeType, filename]);

    React.useEffect(() => {
        let revoked = false;

        async function run() {
            if (!file) return;

            setErr(null);
            setObjectUrl(null);

            if (!supported) return;

            setLoading(true);
            try {
                const blob = await downloadBlob(file.id);
                if (revoked) return;

                const url = URL.createObjectURL(blob);
                setObjectUrl(url);
            } catch (e) {
                const msg = e instanceof Error ? e.message : String(e);
                setErr(msg);
            } finally {
                if (!revoked) setLoading(false);
            }
        }

        run();

        return () => {
            revoked = true;
            if (objectUrl) URL.revokeObjectURL(objectUrl);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [file?.id]);

    const prevDisabled = currentIndex <= 0;
    const nextDisabled = currentIndex >= files.length - 1;

    const handlePrev = () => {
        if (!prevDisabled) onChangeIndex(currentIndex - 1);
    };

    const handleNext = () => {
        if (!nextDisabled) onChangeIndex(currentIndex + 1);
    };

    const handleDownloadCurrent = async () => {
        if (!file) return;

        try {
            const blob = await downloadBlob(file.id);
            const a = document.createElement("a");
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = filename || `file_${file.id}`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            URL.revokeObjectURL(url);
        } catch (e) {
            alert(e instanceof Error ? e.message : String(e));
        }
    };

    const openInNewTab = () => {
        const url = getFileUrl(file.id);
        window.open(url, "_blank", "noopener,noreferrer");
    };

    return (
        <div
            style={{
                border: "1px solid rgba(0,0,0,0.10)",
                borderRadius: 12,
                overflow: "hidden",
            }}
        >
            {/* Header */}
            <div
                style={{
                    padding: "10px 12px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    background: "rgba(0,0,0,0.02)",
                    borderBottom: "1px solid rgba(0,0,0,0.08)",
                }}
            >
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <div style={{ fontWeight: 700 }}>{filename}</div>
                    <div style={{ opacity: 0.7, fontSize: 12 }}>
                        {mimeType || "unknown"} • {currentIndex + 1}/{files.length}
                    </div>
                </div>

                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                    <button
                        type="button"
                        onClick={handlePrev}
                        disabled={prevDisabled}
                        style={{
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "1px solid rgba(0,0,0,0.12)",
                            background: "white",
                            cursor: prevDisabled ? "not-allowed" : "pointer",
                            fontWeight: 600,
                            opacity: prevDisabled ? 0.5 : 1,
                        }}
                    >
                        Previous
                    </button>

                    <button
                        type="button"
                        onClick={handleNext}
                        disabled={nextDisabled}
                        style={{
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "1px solid rgba(0,0,0,0.12)",
                            background: "white",
                            cursor: nextDisabled ? "not-allowed" : "pointer",
                            fontWeight: 600,
                            opacity: nextDisabled ? 0.5 : 1,
                        }}
                    >
                        Next
                    </button>

                    <button
                        type="button"
                        onClick={handleDownloadCurrent}
                        style={{
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "1px solid rgba(0,0,0,0.12)",
                            background: "white",
                            cursor: "pointer",
                            fontWeight: 700,
                        }}
                    >
                        Download
                    </button>

                    <button
                        type="button"
                        onClick={openInNewTab}
                        style={{
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "1px solid rgba(0,0,0,0.12)",
                            background: "white",
                            cursor: "pointer",
                            fontWeight: 700,
                        }}
                    >
                        Open
                    </button>

                    <button
                        type="button"
                        onClick={onClose}
                        style={{
                            padding: "8px 10px",
                            borderRadius: 10,
                            border: "1px solid rgba(0,0,0,0.12)",
                            background: "white",
                            cursor: "pointer",
                            fontWeight: 700,
                        }}
                    >
                        Close
                    </button>
                </div>
            </div>

            {/* Body */}
            <div style={{ padding: 12 }}>
                {!supported && (
                    <div style={{ opacity: 0.8 }}>
                        This file type can’t be previewed here. Use <b>Download</b> or <b>Open</b>.
                    </div>
                )}

                {supported && loading && <div style={{ opacity: 0.8 }}>Loading preview...</div>}
                {supported && err && <div style={{ color: "#e53e3e" }}>{err}</div>}

                {supported && !loading && !err && objectUrl && (
                    <>
                        {mimeType.toLowerCase().startsWith("image/") ? (
                            <img
                                src={objectUrl}
                                alt={filename}
                                style={{ width: "100%", maxHeight: 520, objectFit: "contain" }}
                            />
                        ) : mimeType.toLowerCase() === "application/pdf" ||
                            filename.toLowerCase().endsWith(".pdf") ? (
                            <iframe
                                title={filename}
                                src={objectUrl}
                                style={{
                                    width: "100%",
                                    height: 520,
                                    border: "1px solid rgba(0,0,0,0.08)",
                                    borderRadius: 10,
                                }}
                            />
                        ) : (

                            <iframe
                                title={filename}
                                src={objectUrl}
                                style={{
                                    width: "100%",
                                    height: 520,
                                    border: "1px solid rgba(0,0,0,0.08)",
                                    borderRadius: 10,
                                }}
                            />
                        )}
                    </>
                )}
            </div>
        </div>
    );
};