import React, { useState, useEffect, useRef } from 'react';
import { X, Check } from 'lucide-react';

const UploadAssignmentsModal = ({ isOpen, onClose }) => {
  const [files, setFiles] = useState([]);
  const fileInputRef = useRef(null);
  const uploadingRef = useRef(null);

  const handleFileChange = (event) => {
    const selectedFiles = Array.from(event.target.files);
    const newFiles = selectedFiles.map((file, index) => ({
      id: Date.now() + index,
      file,
      name: file.name,
      size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
      type: file.name.split('.').pop().toLowerCase(),
      status: 'queue',
      progress: 0,
    }));
    setFiles(prev => [...prev, ...newFiles]);
  };

  const handleClose = () => {
    if (uploadingRef.current) clearInterval(uploadingRef.current);
    setFiles([]);
    onClose();
  };

  const removeFile = (id) => {
    const isUploading = files.find(f => f.id === id && f.status === 'uploading');
    if (isUploading && uploadingRef.current) {
      clearInterval(uploadingRef.current);
      uploadingRef.current = null;
    }
    setFiles(prev => prev.filter(f => f.id !== id));
  };

  const startUpload = (fileId) => {
    let progress = 0;
    setFiles(prev =>
      prev.map(f => f.id === fileId ? { ...f, status: 'uploading', progress: 0, timeLeft: '5 secs left' } : f)
    );

    const interval = setInterval(() => {
      progress += 1;
      setFiles(prev =>
        prev.map(f => {
          if (f.id !== fileId) return f;
          if (progress >= 100) {
            clearInterval(interval);
            uploadingRef.current = null;
            return { ...f, progress: 100, status: 'completed' };
          }
          const timeLeft = `${Math.max(1, Math.ceil((100 - progress) / 20))} secs left`;
          return {
            ...f,
            progress,
            timeLeft
          };
        })
      );
    }, 50);

    uploadingRef.current = interval;
  };

  useEffect(() => {
    const currentlyUploading = files.find(f => f.status === 'uploading');
    const nextInQueue = [...files].reverse().find(f => f.status === 'queue');

    if (!currentlyUploading && nextInQueue) {
      startUpload(nextInQueue.id);
    }
  }, [files]);

  const getFileIcon = (type) => {
    const baseClasses = "w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold text-sm";
    switch (type) {
      case 'pdf': return <div className={`${baseClasses} bg-red-500`}>.PDF</div>;
      case 'doc': return <div className={`${baseClasses} bg-blue-500`}>.DOC</div>;
      case 'xls': return <div className={`${baseClasses} bg-green-500`}>.XLS</div>;
      default: return <div className={`${baseClasses} bg-gray-500`}>.{type.toUpperCase()}</div>;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-transparent backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl w-full max-w-[580px] mx-4 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-100">
          <h2 className="text-2xl font-medium text-gray-900">Upload Assignments</h2>
          <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 transition-colors">
            <X size={24} className="cursor-pointer" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Upload Section */}
          <div className="mb-6">
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload files</h3>
            <p className="text-sm text-[#A0AEC0] mb-2">
              Max file size is 20MB. Supported file types are .pdf/ .doc/ .jpg/ .png/ .xls
            </p>

            <div
              onClick={() => fileInputRef.current.click()}
              className="cursor-pointer flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-gray-400 transition-colors"
            >
              {/* Upload Icon */}
              <svg width="25" height="24" viewBox="0 0 25 24" fill="none">
                <path d="M12.5 8V2L10.5 4" stroke="#A0AEC0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12.5 2L14.5 4" stroke="#A0AEC0" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M7.5 12C3.5 12 3.5 13.79 3.5 16V17C3.5 19.76 3.5 22 8.5 22H16.5C20.5 22 21.5 19.76 21.5 17V16C21.5 13.79 21.5 12 17.5 12C16.5 12 16.22 12.21 15.7 12.6L14.68 13.68C13.5 14.94 11.5 14.94 10.31 13.68L9.3 12.6C8.78 12.21 8.5 12 7.5 12Z" stroke="#A0AEC0" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M5.5 11.9991V9.99906C5.5 7.98906 5.5 6.32906 8.5 6.03906" stroke="#A0AEC0" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M19.5 11.9991V9.99906C19.5 7.98906 19.5 6.32906 16.5 6.03906" stroke="#A0AEC0" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="text-gray-600 text-[14px]">
                Drag and drop files here or{' '}
                <span className="text-blue-600 cursor-pointer hover:text-blue-800 font-medium">Choose</span> file to upload
              </p>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </div>
          </div>

          {/* File List */}
          <div className="space-y-3 mb-6">
            {[...files].reverse().map((file) => (
              <div key={file.id} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg">
                {getFileIcon(file.type)}

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{file.name}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs text-gray-500">{file.size}</span>
                    {file.status === 'uploading' && (
                      <>
                        <span className="text-xs text-gray-500">-</span>
                        <span className="text-xs text-gray-500">{file.timeLeft}</span>
                      </>
                    )}
                  </div>

                  {file.status === 'uploading' && (
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${file.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {file.status === 'uploading' && (
                    <span className="text-xs text-gray-500 font-medium">{file.progress}%</span>
                  )}
                  {file.status === 'completed' ? (
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M16.19 2H7.81C4.17 2 2 4.17 2 7.81V16.18C2 19.83 4.17 22 7.81 22H16.18C19.82 22 21.99 19.83 21.99 16.19V7.81C22 4.17 19.83 2 16.19 2ZM16.78 9.7L11.11 15.37C10.97 15.51 10.78 15.59 10.58 15.59C10.38 15.59 10.19 15.51 10.05 15.37L7.22 12.54C6.93 12.25 6.93 11.77 7.22 11.48C7.51 11.19 7.99 11.19 8.28 11.48L10.58 13.78L15.72 8.64C16.01 8.35 16.49 8.35 16.78 8.64C17.07 8.93 17.07 9.4 16.78 9.7Z" fill="#48BB78"/>
                    </svg>
                    
                  ) : file.status === 'queue' ? (
                    <div className="w-6 h-6 relative">
                      <div className="w-full h-full border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin"></div>
                    </div>
                  ) : (
                    <button
                      onClick={() => removeFile(file.id)}
                      className="w-6 h-6 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <X size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Buttons */}
          <div className="flex gap-3 justify-end">
            <button
              onClick={handleClose}
              className="px-6 py-2 text-gray-700 rounded-xl hover:bg-gray-200 cursor-pointer border border-[#CBD5E0] transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                console.log('Importing files...');
                handleClose();
              }}
              className="px-6 py-2 bg-[#566FE8] text-white rounded-xl cursor-pointer hover:bg-[#566FE8]/80 transition-colors font-medium"
            >
              Import
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UploadAssignmentsModal;
