import { useRef, useState, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";
import { FILE_TYPES } from "../course_CRUD_utils"; // 배열: ["Course Slides", "Textbook", "Course Notes", "Others"]
import { ASSIGNMENT_TYPES } from "../assignment/assignment_CRUD_utils";
import { useTranslation } from "react-i18next"; //for Multi-language


export default function FileUploadBox({
  blocks,
  setBlocks,
  isAssignment,
  blockRefs,
  adjustHeight
}) {
  const fileInputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const { t } = useTranslation("course"); //for translation


  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };

  const handleChooseClick = () => {
    fileInputRef.current.click();
  };

  const handleFiles = (files) => {
    const file = files[0];
    if (!file) return;
    if (blocks.length === 0) {
      const fileBlock = {
        id: uuidv4(),
        type: isAssignment ? ASSIGNMENT_TYPES[0] : FILE_TYPES[0],
        content: file,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
        mime: file.type,
      }
      setBlocks([fileBlock]);
      return;
    }
    const lastBlock = blocks[blocks.length - 1].content.length > 0 ? blocks.length : blocks.length - 1;
    const fileBlock = {
      id: uuidv4(),
      type: isAssignment ? ASSIGNMENT_TYPES[0] : FILE_TYPES[0],
      content: file,
      name: file.name,
      size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
      mime: file.type,
      blockIndex: lastBlock,
    };
    const nextTextBlock = {
      id: uuidv4(),
      type: "text",
      content: "",
    };

    const updated = [...blocks];
    updated.splice(lastBlock + 1, 0, fileBlock);         // replace current block

    // updated.splice(lastBlock + 2, 0, nextTextBlock); // insert new text block
    // Don't create any new text blocks - user wants only one text box
    setBlocks(updated);
    const newUpload = {
      file,
      name: file.name,
      size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
      type: file.name.split(".").pop().toLowerCase(),
      progress: 0,
    };
    setTimeout(() => {
      const el = blockRefs.current[nextTextBlock.id];
      if (el) {
        el.focus();
        adjustHeight(el);
      }
    }, 0);
    // Removed all setTimeout and focus management related to creating new text blocks.
  };

  return (
    <div className="space-y-4">
      {/* Upload Box */}
      <div
        className={`mt-25 border-[1.5px] border-dashed border-gray-300 rounded-xl h-30 flex flex-col items-center justify-center text-center ${isDragging ? "bg-blue-50 border-blue-400" : ""
          } transition cursor-pointer`}
        onClick={handleChooseClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <img className="mb-2" src="/icons/add-content/directbox-send.png" alt="Upload icon" />
        <p className="text-gray-600 text-sm">
          {t("fileUploadBox.prompt")}{" "}
          <span className="text-blue-600 hover:underline">
            {t("fileUploadBox.choose")}
          </span>{" "}
          {t("fileUploadBox.toUpload")}
        </p>

        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple={false}
          onChange={(e) => handleFiles(e.target.files)}
        />
      </div>

      {/* Upload List */}
      {/* <div className="space-y-4">
        {uploads.map((file, idx) => (
          <div
            key={idx}
            className="flex items-center space-x-3 px-5 pt-5 pb-3 border-[1.5px] border-[rgba(203,213,224,1)] rounded-xl"
          >
            <div className="w-full">
              <div className="flex items-center space-x-3">
                <img
                  className="rounded-lg flex items-center justify-center font-bold uppercase text-xs"
                  src={getIcon(file.type)}
                  alt="Upload icon"
                />
                <div className="flex-1">
                  <div className="text-sm font-medium truncate">{file.name}</div>
                  <div className="text-xs text-gray-500">
                    {file.size} – {file.progress < 100 ? `${Math.ceil((100 - file.progress) / 10)} secs left` : "Done"}
                  </div>
                </div>
              </div>
              {file.progress < 100 && (
                <div className="w-full bg-gray-200 h-1 rounded mt-3">
                  <div
                    className="bg-blue-500 h-1 rounded transition-all duration-300"
                    style={{ width: `${file.progress}%` }}
                  />
                </div>
              )}
            </div>
          </div>
        ))}
      </div> */}
    </div>
  );
}
