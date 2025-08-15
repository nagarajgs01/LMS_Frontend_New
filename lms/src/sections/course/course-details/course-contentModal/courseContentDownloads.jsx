import React, { useMemo } from "react";
import { getBadgeColor, FILE_TYPES } from '../../add-content/course_CRUD_utils';
import styles from './styles.module.scss';


const CourseContentDownloads = ({ courseDetails, isCourseContent }) => {
  const allCourseContents = useMemo(() => {
    return isCourseContent
          ? courseDetails.flatMap(detail => detail)
          : [courseDetails];
  }, [courseDetails, isCourseContent]);

  const fileCourseContents = useMemo(() => {
    return allCourseContents.filter(courseContent =>
      courseContent.contents?.some(content => FILE_TYPES.includes(content.type))
    );
  }, [allCourseContents]);

  // Download handler
  const handleDownload = (fileContent) => {
    // If fileContent is a File object
    const url = URL.createObjectURL(fileContent);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileContent.name ?? "downloaded_file";
    a.click();
    URL.revokeObjectURL(url);
  };
  const handleOpenInNewTab = (fileContent) => {
    const fileName = fileContent.name?.toLowerCase() ?? "";
    const ext = fileName.split('.').pop().toLowerCase();
    
    // Create a new blob with proper MIME type based on file extension
    let mimeType = 'application/octet-stream'; // default
    
    switch (ext) {
      case 'pdf':
        mimeType = 'application/pdf';
        break;
      case 'jpg':
      case 'jpeg':
        mimeType = 'image/jpeg';
        break;
      case 'png':
        mimeType = 'image/png';
        break;
      case 'gif':
        mimeType = 'image/gif';
        break;
      case 'txt':
        mimeType = 'text/plain';
        break;
      case 'doc':
        mimeType = 'application/msword';
        break;
      case 'docx':
        mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
        break;
      case 'ppt':
        mimeType = 'application/vnd.ms-powerpoint';
        break;
      case 'pptx':
        mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
        break;
      default:
        mimeType = 'application/octet-stream';
    }
    
    const blobWithType = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blobWithType);

    const win = window.open(url, "_blank", "noopener,noreferrer");

    if (!win) {
      alert("Popup was blocked. Please allow popups for this site.");
    }

    // Clean up the URL object after a delay to prevent memory leaks
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 1000);
  };
  return (
    <div className={`${styles.card}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>{isCourseContent ? "All Course Contents Download" : "Weekly Course Contents Download"}</h3>
        {/* <a href="#" className="text-blue-500 text-sm">See all</a> */}
      </div>
      {/* <div className="space-y-3 max-h-[300px] overflow-y-auto"> */}
      
      <div className="flex flex-col gap-2">
        {fileCourseContents.map((courseContent, aIndex) => {
          const fileContents = (courseContent.contents ?? []).filter(c =>
            FILE_TYPES.includes(c.type)
          );

          return fileContents.map((fileContent, fIndex) => (
            <div
              key={`${aIndex}-${fIndex}`}
              className="flex items-center justify-between px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 w-[110px]">
                  <span
                    className={`flex items-center px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(fileContent.type)}`}
                  >
                    {fileContent.type}
                  </span>
                </div>
                <div className="flex items-center gap-2 w-[150px]">
                  <span
                    className="text-sm text-gray-800 cursor-pointer"
                    onClick={() => handleOpenInNewTab(fileContent.content)}
                  >
                    {fileContent.name}
                  </span>
                </div>
              </div>
              <button
                className="ml-4 px-3 py-1 cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
                onClick={() => handleDownload(fileContent.content)}
                disabled={!fileContent}
              >
                Download
              </button>
            </div>
          ));
        })}
    </div>
    </div>
  );
};

export default CourseContentDownloads;
