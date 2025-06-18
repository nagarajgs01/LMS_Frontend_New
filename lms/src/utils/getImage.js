import axios from 'axios';

export default async function getProfileImageUrl(filePath) {
  const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
  try {
    const response = await axios.get(`${API_DOMAIN}/common/readFile/`, {
      params: { filePath },
      responseType: "arraybuffer",
    });

    const mimeType = "image/png";
    const blob = new Blob([response.data], { type: mimeType });
    const fileURL = URL.createObjectURL(blob);
    return fileURL;
  } catch (e) {
    console.error(`Error fetching profile image ${filePath}:`, e);
    return null;
  }
};