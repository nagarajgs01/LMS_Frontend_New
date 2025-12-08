import axios from "axios";
import { getFileMetadata } from "./fileMetadataCache";

// Supports BOTH:
//  - fetchFileById(123, token)        → course files (uses diskFiles metadata)
//  - fetchFileById(fileObj, token)    → assignment files (uses file.path / file.name if metadata fails)
export default async function fetchFileById(fileOrId, token) {
  const API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

  try {
    // 1) Normalize inputs
    const isObject = typeof fileOrId === "object" && fileOrId !== null;

    const fileId = isObject
      ? fileOrId.fileId ?? fileOrId.id
      : fileOrId;

    let filePathFromCaller = isObject ? fileOrId.path : null;
    let fileNameFromCaller = isObject ? fileOrId.name : null;
    let typeFromCaller = isObject ? fileOrId.type : null;

    let filePath = filePathFromCaller;
    let fileName = fileNameFromCaller || "downloaded-file";
    let contentType = typeFromCaller || "application/octet-stream";

    // 2) Try metadata ONLY if we have a fileId (course files / shared files)
    let metadata = null;
    if (fileId != null) {
      try {
        metadata = await getFileMetadata(fileId, token);
      } catch (e) {
        metadata = null;
      }
    }

    // 3) If metadata is valid → override path & name
    if (metadata && metadata.code === "200" && metadata.data) {
      filePath = metadata.data.path;
      fileName = metadata.data.name || fileName;
    }

    // 4) If still no path, but caller gave one (assignment files), use that
    if (!filePath && filePathFromCaller) {
      filePath = filePathFromCaller;
    }

    if (!filePath) {
      throw new Error("No file path available for download");
    }

    // 5) Actually fetch file from MinIO
    const fileRes = await axios.get(`${API_DOMAIN}/files/downloadFileMinIO`, {
      headers: { token },
      params: {
        bucket: "lms-uploads",
        fileDest: filePath,
      },
      responseType: "arraybuffer",
    });

    contentType = fileRes.headers["content-type"] || contentType;

    const blob = new Blob([fileRes.data], { type: contentType });

    // Debug logs (optional)
    console.log("🔍 Fetching MinIO file:", filePath);
    console.log("🔑 Using token:", token?.slice(0, 10) + "...");

    return {
      blob,
      fileName,
      contentType,
    };
  } catch (error) {
    console.error("Error fetching file by ID:", error);
    return null;
  }
}
