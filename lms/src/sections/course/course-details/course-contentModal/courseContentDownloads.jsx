import React, { useMemo } from "react";
import { getBadgeColor, FILE_TYPES } from '../../add-content/course_CRUD_utils';
import styles from './styles.module.scss';
import fetchFileById from "./../../../../utils/getFileUsingFileId.js"
import { useTranslation } from "react-i18next"; //used for multi-language


const CourseContentDownloads = ({ courseDetails, isCourseContent }) => {

  const { t } = useTranslation("course");  //used for multi-language



  // console.log("courseDetails", courseDetails);
  // const allCourseContents = useMemo(() => {
  //   return isCourseContent
  //         ? courseDetails.flatMap(detail => detail)
  //         : [courseDetails];
  // }, [courseDetails, isCourseContent]);

  // const fileCourseContents = useMemo(() => {
  //   console.log("IN COURSE CONTENT DOWNLOAD");
  //   console.log(courseDetails);
  //   return courseDetails.filter(content =>
  //     FILE_TYPES.includes(content.type)
  //   );
  // }, [courseDetails]);

  const fileCourseContents = useMemo(() => {
  const list = Array.isArray(courseDetails) ? courseDetails : [];
  return list.filter(
    (content) =>
      content &&
      (content.type === "file" || FILE_TYPES.includes(content.type))
  );
}, [courseDetails]);


  // ✅ Show More / Show Less logic
  const [showAll, setShowAll] = React.useState(false);
  const INITIAL_ITEMS_COUNT = 4;

  const displayedFiles = useMemo(() => {
    const reversed = [...fileCourseContents].reverse();
    return showAll ? reversed : reversed.slice(0, INITIAL_ITEMS_COUNT);
  }, [fileCourseContents, showAll]);

  const hasMoreItems = fileCourseContents.length > INITIAL_ITEMS_COUNT;



  // Clear cached blobs once per page reload
  if (!window.__cacheClearedOnce) {
    for (const key in localStorage) {
      if (key.startsWith("file_")) {
        localStorage.removeItem(key);
      }
    }
    window.__cacheClearedOnce = true;
    console.log("Cleared old blob cache on page load");
  }

  // Download handler
  // const handleDownload = (fileContent) => {
  //   // If fileContent is a File object
  //   const url = URL.createObjectURL(fileContent);
  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = fileContent.name ?? "downloaded_file";
  //   a.click();
  //   URL.revokeObjectURL(url);
  // };

  const handleDownload = async (fileContent) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.accessToken;
      if (!token) {
        console.error("No token found");
        return;
      }

      const cacheKey = `file_${fileContent.fileId}`;
      let blobUrl, fileName;

      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const cachedData = JSON.parse(cached);
        blobUrl = cachedData.blobUrl;
        fileName = cachedData.fileName;
      } else {
        const fileData = await fetchFileById(fileContent.fileId, token);
        if (!fileData) {
          alert(t("downloads.fetchFailed"));
          return;
        }
        const { blob, fileName: fName, contentType } = fileData;
        fileName = fName;
        blobUrl = URL.createObjectURL(blob);
        localStorage.setItem(cacheKey, JSON.stringify({ blobUrl, fileName, contentType }));
      }

      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;
      a.click();
    } catch (err) {
      console.error("Error downloading file:", err);
    }
  };

  // const handleOpenInNewTab = (fileContent) => {
  //   const fileName = fileContent.name?.toLowerCase() ?? "";
  //   const isPdf = fileName.endsWith(".pdf");
  //   const isImage = fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") || fileName.endsWith(".png") || fileName.endsWith(".gif");
  //   if (!isPdf && !isImage) {
  //     handleDownload(fileContent);
  //     return;
  //   }
  //   const ext = fileName.split('.').pop().toLowerCase();

  //   // Create a new blob with proper MIME type based on file extension
  //   let mimeType = 'application/octet-stream'; // default

  //   switch (ext) {
  //     case 'pdf':
  //       mimeType = 'application/pdf';
  //       break;
  //     case 'jpg':
  //     case 'jpeg':
  //       mimeType = 'image/jpeg';
  //       break;
  //     case 'png':
  //       mimeType = 'image/png';
  //       break;
  //     case 'gif':
  //       mimeType = 'image/gif';
  //       break;
  //   //   case 'txt':
  //   //     mimeType = 'text/plain';
  //   //     break;
  //   //   case 'doc':
  //   //     mimeType = 'application/msword';
  //   //     break;
  //   //   case 'docx':
  //   //     mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  //   //     break;
  //   //   case 'ppt':
  //   //     mimeType = 'application/vnd.ms-powerpoint';
  //   //     break;
  //   //   case 'pptx':
  //   //     mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
  //   //     break;
  //     default:
  //       mimeType = 'application/octet-stream';
  //   }

  //   const blob = new Blob([fileContent], { type: mimeType });
  //   const url = URL.createObjectURL(blob);

  //   // const blobWithType = new Blob([fileContent], { type: mimeType });
  //   // const url = URL.createObjectURL(blobWithType);

  //   const win = window.open(url, "_blank", "noopener,noreferrer");

  //   if (!win) {
  //     alert("Popup was blocked. Please allow popups for this site.");
  //   }

  //   // Clean up the URL object after a delay to prevent memory leaks
  //   setTimeout(() => {
  //     URL.revokeObjectURL(url);
  //   }, 1000);
  // };

  const handleOpenInNewTab = async (fileContent) => {

    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.accessToken;
      if (!token) {
        console.error("No token found");
        return;
      }

      const cacheKey = `file_${fileContent.fileId}`;
      let blobUrl, fileName, contentType;

      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        const cachedData = JSON.parse(cached);
        blobUrl = cachedData.blobUrl;
        fileName = cachedData.fileName;
        contentType = cachedData.contentType;
      } else {
        const fileData = await fetchFileById(fileContent.fileId, token);
        if (!fileData) {
          alert(t("downloads.fetchFailed"));
          return;
        }
        const { blob, fileName: fName, contentType: cType } = fileData;
        fileName = fName;
        contentType = cType;

        //Force proper PDF blob if type is pdf
        const ext = fileName.split(".").pop().toLowerCase();
        let finalBlob = blob;
        if (ext === "pdf" && !contentType.includes("pdf")) {
          finalBlob = new Blob([blob], { type: "application/pdf" });
          contentType = "application/pdf";
        }

        blobUrl = URL.createObjectURL(finalBlob);
        localStorage.setItem(cacheKey, JSON.stringify({ blobUrl, fileName, contentType }));
      }

      //Now open PDF inline, others download
      if (contentType.includes("pdf")) {
        window.open(blobUrl, "_blank", "noopener,noreferrer");
      } else {
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        a.click();
      }
    } catch (err) {
      console.error("Error opening file:", err);
    }
  };


  return (
    <div className={`${styles.card}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>{isCourseContent ? t("downloads.sectionTitleAll") : t("downloads.sectionTitleWeekly")}</h3>
        {/* <a href="#" className="text-blue-500 text-sm">See all</a> */}
      </div>
      {/* <div className="space-y-3 max-h-[300px] overflow-y-auto"> */}

      <div className="flex flex-col gap-2">
        {displayedFiles.map((courseContent, aIndex) => (
          <div
            key={`${aIndex}`}
            className="flex items-center justify-between px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 w-[110px]">
                <span
                  className={`flex items-center px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(
                    courseContent.category
                  )}`}
                >
                  {courseContent.category}
                </span>
              </div>
              <div className="flex items-center gap-2 w-[220px]">
                <span
                  className="text-sm text-gray-800 cursor-pointer"
                  onClick={() => handleOpenInNewTab(courseContent)}
                >
                  {courseContent.name.length > 20
                    ? courseContent.name.slice(0, 20) + "..."
                    : courseContent.name}


                </span>
              </div>
            </div>
            <button
              className="ml-4 px-3 py-1 cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
              onClick={() => handleDownload(courseContent)}
              disabled={!courseContent}
            >
              {t("downloads.downloadButton")}
            </button>
          </div>
        ))}

        {/* ✅ Show More / Less Button */}
        {hasMoreItems && (
          <div className="flex justify-center mt-4">
            <button
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200 border border-blue-200 hover:border-blue-300"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll
                ? t("downloads.showLess")
                : t("downloads.showMore", {
                  count: fileCourseContents.length - INITIAL_ITEMS_COUNT,
                })}
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default CourseContentDownloads;
