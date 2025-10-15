import React, { useMemo, useState } from "react";
import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import styles from './styles.module.scss';
import { ASSIGNMENT_TYPES } from '../../add-content/assignment/assignment_CRUD_utils';
import fetchFileById from "./../../../../utils/getFileUsingFileId.js";

const typeColorMap = {
  Homework: "bg-blue-500",
  Project: "bg-green-500",
  Quiz: "bg-yellow-500",
  // Add more mappings as needed
};

//NAGARAJ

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
    if (!courseDetails) return [];
    return isCourseContent
      ? Array.isArray(courseDetails)
        ? courseDetails.flatMap(detail => detail.assignments ?? [])
        : []
      : courseDetails.assignments ?? [];
  }, [courseDetails, isCourseContent]);


  const fileAssignments = useMemo(() => {
    return allAssignments.filter(assignment =>
      assignment.contents?.some(content => content.type === "file" || ASSIGNMENT_TYPES.includes(content.type))
    );
    console.log(allAssignments);

  }, [allAssignments]);

  // Flatten all file items for Show More / Show Less functionality
  const allFileItems = useMemo(() => {
    const items = [];
    fileAssignments.forEach((assignment, aIndex) => {
      const fileContents = (assignment.contents ?? []).filter(
        (c) => c.type === "file" || ASSIGNMENT_TYPES.includes(c.type)
      );
  
      fileContents.forEach((fileContent, fIndex) => {
        items.push({
          assignment,
          fileContent: {
            ...fileContent,
            assignmentType: assignment.assignmentType || assignment.type || "file",
            dueTime: assignment.dueTime,
            parentId: assignment.id,
          },
          key: `${aIndex}-${fIndex}`,
        });
      });
    });
    return items.reverse(); // newest first
  }, [fileAssignments]);
  


  const displayedFileItems = useMemo(() => {
    return showAll ? allFileItems : allFileItems.slice(0, INITIAL_ITEMS_COUNT);
  }, [allFileItems, showAll]);


  const hasMoreItems = allFileItems.length > INITIAL_ITEMS_COUNT;


  // // Download handler
  // const handleDownload = (fileContent) => {
  //   // If fileContent is a File object
  //   const url = URL.createObjectURL(fileContent);
  //   const a = document.createElement("a");
  //   a.href = url;
  //   a.download = fileContent.name ?? "downloaded_file";
  //   a.click();
  //   URL.revokeObjectURL(url);
  // };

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



  const handleOpenInNewTab = async (fileContent) => {
    try {
      const user = JSON.parse(localStorage.getItem("user"));
      const token = user?.accessToken;
      if (!token) {
        console.error("No token found");
        return;
      }

      const cacheKey = `file_${fileContent.fileId}`;
      const cached = localStorage.getItem(cacheKey);

      let blob, fileName, contentType;

      if (cached) {
        console.log("Using cached file");
        const cachedData = JSON.parse(cached);
        fileName = cachedData.fileName;
        contentType = cachedData.contentType;

        const res = await fetch(cachedData.blobUrl);
        blob = await res.blob();
      } else {
        console.log("Fetching file...");
        const fileData = await fetchFileById(fileContent.fileId, token);
        if (!fileData) {
          alert("Failed to fetch file");
          return;
        }

        blob = fileData.blob;
        fileName = fileData.fileName;
        contentType = fileData.contentType;

        const blobUrl = URL.createObjectURL(blob);
        localStorage.setItem(cacheKey, JSON.stringify({ blobUrl, fileName, contentType }));
      }

      //Check extension instead of just contentType
      const isPdf = fileName.toLowerCase().endsWith(".pdf");

      if (isPdf) {
        console.log("Opening PDF inline");
        const pdfBlob = new Blob([blob], { type: "application/pdf" }); // force pdf mime
        const pdfUrl = URL.createObjectURL(pdfBlob);
        const newTab = window.open(pdfUrl, "_blank");
        if (!newTab) alert("Popup blocked, please allow popups");
      } else {
        console.log("Downloading non-PDF file");
        const blobUrl = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = blobUrl;
        a.download = fileName;
        a.click();
        URL.revokeObjectURL(blobUrl);
      }

    } catch (err) {
      console.error("Error opening file:", err);
    }
  };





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
        console.log("Using cached file for download");
        const cachedData = JSON.parse(cached);
        blobUrl = cachedData.blobUrl;
        fileName = cachedData.fileName;
      } else {
        console.log("Fetching file for download...");
        const fileData = await fetchFileById(fileContent.fileId, token);
        if (!fileData) {
          alert("Failed to fetch file");
          return;
        }
        const { blob, fileName: fName, contentType } = fileData;
        fileName = fName;
        blobUrl = URL.createObjectURL(blob);

        localStorage.setItem(
          cacheKey,
          JSON.stringify({ blobUrl, fileName, contentType })
        );
      }

      // Trigger actual browser download
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = fileName;
      a.click();

      setTimeout(() => URL.revokeObjectURL(blobUrl), 5 * 60 * 1000);

    } catch (err) {
      console.error("Error downloading file:", err);
    }
  };



  return (
    <div className={`${styles.card}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>{isCourseContent ? "All Assignments Download" : "Weekly Assignments Download"}</h3>
        {/* <a href="#" className="text-blue-500 text-sm">See all</a> */}
      </div>
      {/* <div className="space-y-3 max-h-[300px] overflow-y-auto"> */}
      <div className="flex flex-col gap-2">
        {displayedFileItems.map(({ assignment, fileContent, key }) => {
          const type = fileContent?.assignmentType ?? "file";
          const name = fileContent?.name ?? "Unnamed File";
          const dueTime = assignment?.dueTime ? new Date(assignment.dueTime) : null;

          return (
            <div key={key} className="flex items-center justify-between px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer">
              <div className="flex items-center gap-2">
                <div className="w-[110px]">
                  <span
                    className={`px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(type)}`}
                  >
                    {type}
                  </span>
                </div>
                <span
                  className="text-sm text-gray-800 cursor-pointer"
                  onClick={() => handleOpenInNewTab(fileContent)}
                >
                  {name.length > 20 ? name.slice(0, 20) + "..." : name}
                </span>
              </div>

              <div className="text-sm text-gray-600">
                {dueTime
                  ? dueTime.toLocaleString("en-US", {
                    month: "short",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })
                  : "No due date"}
              </div>

              <button
                className="ml-4 px-3 py-1 cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
                onClick={() => handleDownload(fileContent)}
                disabled={!fileContent}
              >
                Download
              </button>
            </div>
          );
        })}

        {hasMoreItems && (
          <div className="flex justify-center mt-4">
            <button
              className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200 border border-blue-200 hover:border-blue-300"
              onClick={() => setShowAll(!showAll)}
            >
              {showAll
                ? "Show Less"
                : `Show More (${allFileItems.length - INITIAL_ITEMS_COUNT} more files)`}
            </button>
          </div>
        )}
      </div>

    </div>
  );
};

export default AssignmentDownloads;
