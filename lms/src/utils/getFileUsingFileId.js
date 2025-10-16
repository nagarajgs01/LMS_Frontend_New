import axios from "axios";

//get file using FileId
export default async function fetchFileById(fileId, token) {
  const API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

  try {
    //Fetch file metadata
    const metaRes = await axios.get(`${API_DOMAIN}/diskFiles/selectById/${fileId}`, {
      headers: { token },
    });

    if (metaRes.data.code !== "200") {
      throw new Error("Failed to fetch file metadata");
    }

    const { path: filePath, name: fileName } = metaRes.data.data;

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
