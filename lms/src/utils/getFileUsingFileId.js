import axios from 'axios';

// get file using fileId
export default async function fetchFileById(fileId, token) {
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
    try {
      // get file metadata
      const metaRes = await axios.get(`${API_DOMAIN}/diskFiles/selectById/${fileId}`, {
        headers: { token },
      });
  
      if (metaRes.data.code !== "200") {
        throw new Error("Failed to fetch file metadata");
      }
  
      const { path: filePath, name: fileName,  } = metaRes.data.data;
  
      // get file
      // const fileRes = await axios.get(`${API_DOMAIN}/common/readFile`, {
      //   headers: { token },
      //   params: { filePath },
      //   responseType: "arraybuffer",
      // });
      const fileRes = await axios.get(`${API_DOMAIN}/files/downloadFileMinIO`, {
        headers: {
          'token': token
        },
        params: { 'bucket': 'lms-uploads' , 'fileDest': filePath },
        responseType: "arraybuffer",
      });
  
      // convert to File object
      const blob = new Blob([fileRes.data]);
      const file = new File([blob], fileName); // if MIME type is needed, add it to the second argument
  
      return { meta: metaRes.data.data, file };
    } catch (error) {
      console.error("Error fetching file by ID:", error);
      return null;
    }
  };