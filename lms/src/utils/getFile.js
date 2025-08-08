import axios from 'axios';

export default async function getProfileImageUrl(filePath, token) {
  const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
  try {
    const response = await axios.get(`${API_DOMAIN}/common/readFile`, {
      headers: {
        'token': token
      },
      params: { filePath },
      responseType: "arraybuffer",
    });
    // const response = await axios.get(`${API_DOMAIN}/files/downloadFileMinIO`, {
    //   headers: {
    //     'token': token
    //   },
    //   params: { 'bucket': 'lms-uploads' , 'fileDest': filePath },
    //   responseType: "arraybuffer",
    // });
    //  to get error msg
    // const decoder = new TextDecoder('utf-8'); // or 'iso-8859-1', etc. depending on encoding
    // const text = decoder.decode(response.data);
    // console.log(text);
    console.log('Response:', response);
    const mimeType = "application/pdf";
    const blob = new Blob([response.data], { type: mimeType });
    const fileURL = URL.createObjectURL(blob);
    return fileURL;
  } catch (e) {
    console.error(`Error fetching profile image ${filePath}:`, e);
    return null;
  }
};