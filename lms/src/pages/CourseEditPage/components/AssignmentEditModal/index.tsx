import React, {useState, useEffect, useRef} from 'react';
import {v4} from 'uuid';
import {useTranslation} from "react-i18next";
import BlockEditor from "./components/BlockEditor";

const AssignmentEditModal: React.FC = ({
                                         onClose,
                                         initialDetails,
                                         onSave,
                                         isCourseInfo
                                       }: any) => {
  const [details, setDetails] = useState<any>(null);
  const [titleError, setTitleError] = useState("");
  const [savedBlocks, setSavedBlocks] = useState<any[]>([]);
  
  const {t} = useTranslation("course");
  const blockEditorRef = useRef<any>(null);
  const modalContentRef = useRef<HTMLDivElement>(null);
  
  const isCourseContent = isCourseInfo;
  
  useEffect(() => {
    const defaultBlock = [{
      id: v4(),
      type: 'text',
      content: '<div><br></div>'
    }];
    
    setDetails(initialDetails);
    setSavedBlocks(
      initialDetails?.contents?.length > 0
        ? initialDetails.contents
        : defaultBlock
    );
  }, [initialDetails]);
  
  const handleChange = (field: string, value: any) => {
    setDetails((prev: any) => ({...prev, [field]: value}));
  };
  
  const handleSave = () => {
    if (!details?.name?.trim()) {
      setTitleError(t("courseContentModal.nameRequired"));
      return;
    }
    
    setTitleError("");
    
    const blocks = blockEditorRef.current?.getBlocks?.() || [];
    setSavedBlocks(blocks);
    
    const updatedDetails = {
      ...details,
      contents: blocks,
      status: details.status === "L" ? "E" : details.status
    };
    
    onSave(updatedDetails);
    onClose();
  };
  
  const handleClose = () => {
    setTitleError("");
    onClose();
  };
  
  return (
    <div
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
      onClick={handleClose}
    >
      <div
        ref={modalContentRef}
        className="bg-white rounded-xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-xl font-semibold">
            {isCourseContent
              ? t("courseContentModal.courseSummaryTitle")
              : t("courseContentModal.weeklySummaryTitle")
            }
          </h2>
          <button
            onClick={handleClose}
            className="text-2xl text-gray-500 hover:text-gray-700"
          >
            ×
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-6">
          <div className="mb-6">
            <input
              type="text"
              value={details?.name || ""}
              onChange={(e) => {
                handleChange('name', e.target.value);
                if (titleError) setTitleError("");
              }}
              placeholder={
                isCourseContent
                  ? t("courseContentModal.courseNamePlaceholder")
                  : t("courseContentModal.untitledPagePlaceholder")
              }
              className="w-full p-3 text-lg border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {titleError && (
              <p className="text-red-500 text-sm mt-2">{titleError}</p>
            )}
          </div>
          
          <div className="min-h-[300px] border border-gray-300 rounded-lg overflow-hidden">
            <BlockEditor
              ref={blockEditorRef}
              initialBlocks={savedBlocks}
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-3 p-6 border-t bg-gray-50">
          <button
            onClick={handleClose}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-100"
          >
            {t("courseContentModal.cancel")}
          </button>
          <button
            onClick={handleSave}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            {t("courseContentModal.save")}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AssignmentEditModal;