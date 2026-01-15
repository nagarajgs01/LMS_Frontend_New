import React, {useRef, useState} from 'react';
import {v4} from 'uuid';
import {useTranslation} from "react-i18next";
import {ASSIGNMENT_TYPES} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";
import {FILE_TYPES} from "@/sections/course/add-content/course_CRUD_utils";

interface FileUploadBoxProps {
  blocks: any[];
  setBlocks: (blocks: any[]) => void;
  isAssignment?: boolean;
  blockRefs: any;
  adjustHeight: (id: string) => void;
}

const FileUploadBox: React.FC<FileUploadBoxProps> = ({
                                                       blocks,
                                                       setBlocks,
                                                       isAssignment,
                                                       blockRefs,
                                                       adjustHeight
                                                     }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const {t} = useTranslation("course");
  
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  
  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };
  
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFiles(e.dataTransfer.files);
      e.dataTransfer.clearData();
    }
  };
  
  const handleChooseClick = () => {
    fileInputRef.current?.click();
  };
  
  const handleFiles = (files: FileList) => {
    const file = files[0];
    if (!file) return;
    
    if (blocks.length === 0) {
      const fileBlock = {
        id: v4(),
        type: isAssignment ? ASSIGNMENT_TYPES[0] : FILE_TYPES[0],
        content: file,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        mime: file.type,
      };
      setBlocks([fileBlock]);
      return;
    }
    
    const lastBlock = blocks[blocks.length - 1].content.length > 0 ? blocks.length : blocks.length - 1;
    const fileBlock = {
      id: v4(),
      type: isAssignment ? ASSIGNMENT_TYPES[0] : FILE_TYPES[0],
      content: file,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      mime: file.type,
      blockIndex: lastBlock,
    };
    const nextTextBlock = {
      id: v4(),
      type: "text",
      content: "",
    };
    
    const updated = [...blocks];
    updated.splice(lastBlock + 1, 0, fileBlock);
    setBlocks(updated);
    `${(file.size / 1024 / 1024).toFixed(1)} MB`;
    file.name.split(".").pop()?.toLowerCase();
    setTimeout(() => {
      const el = blockRefs.current[nextTextBlock.id];
      if (el) {
        el.focus();
        adjustHeight(el);
      }
    }, 0);
  };
  
  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(e.target.files);
    }
  };
  
  return (
    <div className="space-y-4">
      <div
        className={`mt-6 border-2 border-dashed rounded-xl h-32 flex flex-col items-center justify-center text-center transition-all duration-200 cursor-pointer
          ${isDragging
          ? "bg-blue-50 border-blue-400 border-solid shadow-sm"
          : "border-gray-300 hover:border-blue-300 hover:bg-blue-50"}`}
        onClick={handleChooseClick}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <img
          className="mb-2 w-10 h-10 opacity-70"
          src="/icons/add-content/directbox-send.png"
          alt="Upload icon"
        />
        <p className="text-gray-600 text-sm px-4">
          {t("fileUploadBox.prompt")}{" "}
          <span className="text-blue-600 hover:underline font-medium">
            {t("fileUploadBox.choose")}
          </span>{" "}
          {t("fileUploadBox.toUpload")}
        </p>
        <p className="text-xs text-gray-400 mt-1">
          {t("fileUploadBox.dragDrop") || "or drag and drop"}
        </p>
        
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          multiple={false}
          onChange={handleFileInputChange}
        />
      </div>
    </div>
  );
};

export default FileUploadBox;