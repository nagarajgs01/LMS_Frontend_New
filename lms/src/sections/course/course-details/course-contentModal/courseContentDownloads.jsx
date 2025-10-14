import React, { useMemo, useState } from "react";
import { getBadgeColor, FILE_TYPES } from '../../add-content/course_CRUD_utils';
import styles from './styles.module.scss';


const CourseContentDownloads = ({ courseDetails, isCourseContent }) => {
  // console.log("courseDetails", courseDetails);
  // const allCourseContents = useMemo(() => {
  //   return isCourseContent
  //         ? courseDetails.flatMap(detail => detail)
  //         : [courseDetails];
  // }, [courseDetails, isCourseContent]);

  const [showAll, setShowAll] = useState(false);
  const INITIAL_ITEMS_COUNT = 4; // Show 5 items initially

  const fileCourseContents = useMemo(() => {
    return courseDetails.filter(content =>
      FILE_TYPES.includes(content.type)
    ).reverse(); // Show newest content first
  }, [courseDetails]);

  const displayedItems = useMemo(() => {
    return showAll ? fileCourseContents : fileCourseContents.slice(0, INITIAL_ITEMS_COUNT);
  }, [fileCourseContents, showAll]);

  const hasMoreItems = fileCourseContents.length > INITIAL_ITEMS_COUNT;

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
    const isPdf = fileName.endsWith(".pdf");
    const isImage = fileName.endsWith(".jpg") || fileName.endsWith(".jpeg") || fileName.endsWith(".png") || fileName.endsWith(".gif");
    if (!isPdf && !isImage) {
      handleDownload(fileContent);
      return;
    }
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
    //   case 'txt':
    //     mimeType = 'text/plain';
    //     break;
    //   case 'doc':
    //     mimeType = 'application/msword';
    //     break;
    //   case 'docx':
    //     mimeType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
    //     break;
    //   case 'ppt':
    //     mimeType = 'application/vnd.ms-powerpoint';
    //     break;
    //   case 'pptx':
    //     mimeType = 'application/vnd.openxmlformats-officedocument.presentationml.presentation';
    //     break;
      default:
        mimeType = 'application/octet-stream';
    }

    const blob = new Blob([fileContent], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    // const blobWithType = new Blob([fileContent], { type: mimeType });
    // const url = URL.createObjectURL(blobWithType);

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
        {displayedItems.map((courseContent, aIndex) => {
          return (
          <div
            key={`${aIndex}`}
            className="flex items-center justify-between px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
          >
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 w-[110px]">
                <span
                  className={`flex items-center px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(courseContent.type)}`}
                >
                  {courseContent.type}
                </span>
              </div>
              <div className="flex items-center gap-2 w-[220px]">
                <span
                  className="text-sm text-gray-800 cursor-pointer"
                  onClick={() => handleOpenInNewTab(courseContent.content)}
                >
                  {courseContent.name.length > 20   ? courseContent.name.slice(0, 20) + "..."  : courseContent.name}
                </span>
              </div>
            </div>
            <button
              className="ml-4 px-3 py-1 cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
              onClick={() => handleDownload(courseContent.content)}
              disabled={!courseContent}
            >
              Download
            </button>
          </div>
          )
        })}
        
        {/* Show More/Show Less Button */}
        {hasMoreItems && (
          <div className="flex justify-center mt-4">
            <button
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200 border border-blue-200 hover:border-blue-300"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? `Show Less` : `Show More (${fileCourseContents.length - INITIAL_ITEMS_COUNT} more items)`}
            </button>
          </div>
        )}
{/*           
          // const fileContents = (courseContent.contents ?? []).filter(c =>
          //   FILE_TYPES.includes(c.type)
          // );


          // return fileContents.map((fileContent, fIndex) => (
          // )); */}
    </div>
    </div>
  );
};

export default CourseContentDownloads;
