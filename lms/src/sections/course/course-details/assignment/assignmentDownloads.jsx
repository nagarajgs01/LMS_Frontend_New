import React, { useMemo, useState } from "react";
import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import styles from './styles.module.scss';
import { ASSIGNMENT_TYPES } from '../../add-content/assignment/assignment_CRUD_utils';
const typeColorMap = {
  Homework: "bg-blue-500",
  Project: "bg-green-500",
  Quiz: "bg-yellow-500",
  // Add more mappings as needed
};

const AssignmentDownloads = ({ courseDetails, isCourseContent }) => {
  // Flatten all assignments from courseDetails
  // const allAssignments =
  // isCourseContent ? courseDetails.flatMap(detail => detail.assignments ?? []) : courseDetails.assignments ?? [];

  // // Filter assignments that have at least one file-type content
  // const fileAssignments = allAssignments.filter(assignment =>
  //   assignment.contents?.some(content => content.type === "file")
  // );
  
  // Show More functionality
  const [showAll, setShowAll] = useState(false);
  const INITIAL_ITEMS_COUNT = 4; // Show 4 items initially

  const allAssignments = useMemo(() => {
    return isCourseContent
      ? courseDetails.flatMap(detail => detail.assignments ?? [])
      : courseDetails.assignments ?? [];
  }, [courseDetails, isCourseContent]);

  const fileAssignments = useMemo(() => {
    return allAssignments.filter(assignment =>
      assignment.contents?.some(content => content.type === "file" || ASSIGNMENT_TYPES.includes(content.type))
    );
  }, [allAssignments]);

  // Flatten all file items for show more functionality
  const allFileItems = useMemo(() => {
    const items = [];
    fileAssignments.forEach((assignment, aIndex) => {
      const fileContents = (assignment.contents ?? []).filter(c => c.type === "file" || ASSIGNMENT_TYPES.includes(c.type));
      fileContents.forEach((fileContent, fIndex) => {
        items.push({
          assignment,
          fileContent,
          key: `${aIndex}-${fIndex}`,
          aIndex,
          fIndex
        });
      });
    });
    return items.reverse(); // Show newest assignment files first
  }, [fileAssignments]);

  const displayedFileItems = useMemo(() => {
    return showAll ? allFileItems : allFileItems.slice(0, INITIAL_ITEMS_COUNT);
  }, [allFileItems, showAll]);

  const hasMoreItems = allFileItems.length > INITIAL_ITEMS_COUNT;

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
        <h3>{isCourseContent ? "All Assignments Download" : "Weekly Assignments Download"}</h3>
        {/* <a href="#" className="text-blue-500 text-sm">See all</a> */}
      </div>
      {/* <div className="space-y-3 max-h-[300px] overflow-y-auto"> */}
      <div className="flex flex-col gap-2">
        {displayedFileItems.map((item) => {
          const { assignment, fileContent, key } = item;
          return (
            <div key={key} className="flex items-center justify-between  px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer">
             {/* <div key={index} className="flex items-center justify-between"> */}
              <div className="flex items-center gap-2 ">
                <div className="flex items-center gap-2 w-[110px]">
                  <span className={`flex items-center  px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(fileContent.type)}`}>
                      {fileContent.type}
                  </span>
                </div>
                <div className="flex items-center gap-2 w-[200px]">
                  <span className="text-sm text-gray-800 cursor-pointer" onClick={() => handleOpenInNewTab(fileContent.content)}>
                    {fileContent.name.length > 20   ? fileContent.name.slice(0, 20) + "..."  : fileContent.name}
                  </span>
                </div>
                {/* {assignment.isNew && (
                  <span className="text-xs text-white bg-red-500 px-2 py-0.5 rounded-full">NEW</span>
                )} */}
              </div>
              <div className="text-sm text-gray-600 ">
                {new Date(assignment.dueTime).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
              </div>
              <button
                className="ml-4 px-3 py-1 cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
                onClick={() => handleDownload(fileContent.content)}
                disabled={!fileContent}
              >
                Download
              </button>
            </div>
          );
        })}
        
        {/* Show More/Show Less Button */}
        {hasMoreItems && (
          <div className="flex justify-center mt-4">
            <button
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200 border border-blue-200 hover:border-blue-300"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll ? `Show Less` : `Show More (${allFileItems.length - INITIAL_ITEMS_COUNT} more files)`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignmentDownloads;
