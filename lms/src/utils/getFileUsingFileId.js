import axios from "axios";
import { getFileMetadata } from "./fileMetadataCache";

//get file using FileId
export default async function fetchFileById(fileId, token) {
  const API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

  try {
    // 使用缓存的文件元数据获取
    const metadata = await getFileMetadata(fileId, token);
    
    if (!metadata || metadata.code !== "200") {
      throw new Error("Failed to fetch file metadata");
    }

    const { path: filePath, name: fileName } = metadata.data;

    //Fetch file binary from MinIO
    const fileRes = await axios.get(`${API_DOMAIN}/files/downloadFileMinIO`, {
      headers: { token },
      params: { bucket: "lms-uploads", fileDest: filePath },
      responseType: "arraybuffer",
    });

    //Determine MIME type correctly
    const contentType = fileRes.headers["content-type"] || "application/octet-stream";

    //Create blob with MIME type
    const blob = new Blob([fileRes.data], { type: contentType });


    console.log("🔍 Fetching file metadata:", `${API_DOMAIN}/diskFiles/selectById/${fileId}`);
    console.log("🔍 Fetching MinIO file:", `${API_DOMAIN}/files/downloadFileMinIO`);
    console.log("🔑 Using token:", token?.slice(0,10) + "...");



    //Return data needed to open or download the file
    return { blob, fileName: fileName || "downloaded-file", contentType };
  } catch (error) {
    console.error("Error fetching file by ID:", error);
    return null;
  }
}
