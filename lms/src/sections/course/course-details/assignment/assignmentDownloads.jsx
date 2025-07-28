import React from "react";

import styles from './styles.module.scss';
const typeColorMap = {
  Homework: "bg-blue-500",
  Project: "bg-green-500",
  Quiz: "bg-yellow-500",
  // Add more mappings as needed
};

const AssignmentDownloads = ({ courseDetails, isCourseContent }) => {
  // Flatten all assignments from courseDetails
  const allAssignments =
  isCourseContent ? courseDetails.flatMap(detail => detail.assignments ?? []) : courseDetails.assignments ?? [];

  // Filter assignments that have at least one file-type content
  const fileAssignments = allAssignments.filter(assignment =>
    assignment.contents?.some(content => content.type === "file")
  );
  const getBadgeColor = (type) => {
    switch (type.toLowerCase()) {
      case 'assignment':
        return 'bg-sky-400';
      case 'course slides':
        return 'bg-indigo-500';
      case 'textbook':
        return 'bg-green-500';
      case 'course notes':
        return 'bg-yellow-500';
      case 'others':
        return 'bg-gray-400';
      default:
        return 'bg-gray-300';
    }
  };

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
  
    if (!isPdf) {
      alert("Only PDF files can be opened in a new tab.");
      return;
    }
  
    const blob = new Blob([fileContent], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
  
    const win = window.open(url, "_blank", "noopener,noreferrer");
  
    if (!win) {
      alert("Popup was blocked. Please allow popups for this site.");
    }
  
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
  };
  return (
    <div className={`${styles.card}`}>
      <div className={styles.sectionHeaderRow}>
        <h3>{isCourseContent ? "All Assignments Download" : "Weekly Assignments Download"}</h3>
        {/* <a href="#" className="text-blue-500 text-sm">See all</a> */}
      </div>
      <div className="space-y-3 max-h-[300px] overflow-y-auto">
        {fileAssignments.map((assignment, index) => {
          const fileContent = assignment.contents.find(c => c.type === "file")?.content;

          return (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className={`text-xs text-white px-2 py-1 rounded-full ${getBadgeColor(assignment.type)}`}>
                  {assignment.type}
                </span>
                <span className="font-medium cursor-pointer" onClick={() => handleOpenInNewTab(fileContent)}>{assignment.title}</span>
                {/* {assignment.isNew && (
                  <span className="text-xs text-white bg-red-500 px-2 py-0.5 rounded-full">NEW</span>
                )} */}
              </div>
              <div className="text-sm text-gray-600">
                {new Date(assignment.dueTime).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' })}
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
      </div>
    </div>
  );
};

export default AssignmentDownloads;
