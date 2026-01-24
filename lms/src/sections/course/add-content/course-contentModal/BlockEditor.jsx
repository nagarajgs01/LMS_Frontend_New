import React, { useImperativeHandle, forwardRef, useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import CommandMenu from './commandMenu';
import PlusButtonMenu from './commandMenu/plusButtonMenu';
import { FILE_TYPES, getBadgeColor } from '../course_CRUD_utils';
import { ASSIGNMENT_TYPES } from '../assignment/assignment_CRUD_utils';
import FileUploadBox from './FileUploadBox_Component';
import SelectionToolbar from './commandMenu/selectionToolbar';
import { useAuth } from '../../../../contexts/AuthContext';
import axios from 'axios';

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;

const BlockEditor = forwardRef(({ initialBlocks, disabled, isAssignment, assignmentType }, ref) => {
  const { user } = useAuth();
  const [commandMenu, setCommandMenu] = useState({ index: null, type: null });
  const [plusMenu, setPlusMenu] = useState({ index: null });
  const [selectionToolbar, setSelectionToolbar] = useState({ show: false, blockIndex: null });
  const [blocks, setBlocks] = useState(() => {
    return initialBlocks ?? [{ id: uuidv4(), type: 'text', content: '<div><br></div>' }]
  });
 useEffect(() => {
  if (!Array.isArray(initialBlocks)) return;

  const normalized = initialBlocks.map(block => {
    if (block.type !== "file") return block;

    return {
      ...block,
      name: typeof block.name === "string" ? block.name : "Untitled file",
      size: block.size ?? "—",
    };
  });

  setBlocks(normalized);
}, [initialBlocks]);

  const [files, setFiles] = useState([]);

  useEffect(() => {
    const fileBlocks = blocks
      .map((block, index) => {
        if (FILE_TYPES.includes(block.type) || ASSIGNMENT_TYPES.includes(block.type) || block.type === 'file') {
          return { ...block, blockIndex: index };
        }
        return null;
      })
      .filter(Boolean); // discard null

    setFiles(fileBlocks);
    if (blocks.filter(b => b.type === 'text').length === 0) {
      const firstBlock = blocks[0];
      if (firstBlock.type === 'image' || firstBlock.type === 'file' || ASSIGNMENT_TYPES.includes(firstBlock.type) || FILE_TYPES.includes(firstBlock.type)) {
        setTimeout(() => {

          if (firstBlock.type === 'image' || firstBlock.type === 'file' || ASSIGNMENT_TYPES.includes(firstBlock.type) || FILE_TYPES.includes(firstBlock.type)) {
            const updated = [
              {
                id: uuidv4(),
                type: 'text',
                content: '',
              },
              ...blocks
            ];
            setBlocks(updated);
          }
        }, 0);
      }
    }
  }, [blocks]);

  // to read  and manage blocks from parent component
  useImperativeHandle(ref, () => ({
    getBlocks: () => blocks,
    setBlocks: (newBlocks) => setBlocks(newBlocks),
    clearBlocks: () => setBlocks([{ id: uuidv4(), type: 'text', content: '<div><br></div>' }])
  }));

  const isPlaceholderVisible = (block) => {
    return block.content === "" || block.content === "<div><br></div>";
  };

  const blockRefs = useRef({});

  const adjustHeight = (id) => {
    const el = blockRefs.current[id];
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };
  const getIcon = (type) => {
    const lowerType = type.toLowerCase();
    switch (lowerType) {
      case "pdf":
        return "/icons/add-content/pdf.png";
      case "doc":
      case "docx":
        return "/icons/add-content/doc.png";
      case "ppt":
      case "pptx":
        return "/icons/add-content/ppt.png";
      default:
        return "/icons/add-content/directbox-send.png";
    }
  };

  const renderBlock = (block, index) => {
    if (FILE_TYPES.includes(block.type) || ASSIGNMENT_TYPES.includes(block.type) || block.type === 'file') {
      return null; // rendering X → render separately at the bottom
    }
    const commonProps = {
      contentEditable: !disabled,
      suppressContentEditableWarning: true,
      ref: (el) => {
        blockRefs.current[block.id] = el;
        // if the block is empty, set the content
        if (el && el.innerHTML.trim() === '') {
          el.innerHTML = block.content;
        }
        if (block.type === 'text' && el && el.innerHTML !== block.content) {
          el.innerHTML = block.content;
        }
      },
      className: "w-full min-h-[1.5rem] rounded p-2 focus:outline-none overflow-hidden",
      onInput: (e) => handleChangeBlock(index, e.currentTarget.innerHTML),
      onKeyDown: (e) => handleKeyDown(e, index),
      onMouseUp: (e) => handleTextSelection(e, index),
      'data-placeholder': "Write, press 'space' for AI, / for commands.",
      // dangerouslySetInnerHTML: { __html: block.content }
    };

    switch (block.type) {
      case "h1":
        return <h1 key={block.id} {...commonProps} className={`${commonProps.className} text-3xl font-bold`} />;
      case "h2":
        return <h2 key={block.id} {...commonProps} className={`${commonProps.className} text-2xl font-semibold`} />;
      case "h3":
        return <h3 key={block.id} {...commonProps} className={`${commonProps.className} text-xl font-medium`} />;
      case "ul":
        return <ul key={block.id} {...commonProps} className={`${commonProps.className} list-disc pl-5`} />;
      case "ol":
        return <ol key={block.id} {...commonProps} className={`${commonProps.className} list-decimal pl-5`} />;
      case "image":
        return (
          <div key={block.id} {...commonProps} className="my-2">
            <img
              src={block.src}
              alt="Uploaded"
              className="max-w-full rounded-md outline-none"
            />
          </div>
        );
      default:
        return <div key={block.id} {...commonProps} />;
    }
  };

  const renderFileBlock = (fileBlock, idx) => {
    if (!fileBlock || typeof fileBlock !== "object") return null;

    const safeName =
      typeof fileBlock.name === "string" && fileBlock.name.trim()
        ? fileBlock.name
        : "Untitled file";

    const ext = safeName.includes(".")
      ? safeName.split(".").pop().toUpperCase()
      : "";


    const handleDelete = async (e) => {
      e.stopPropagation(); // prevent file opening
      const confirmDelete = window.confirm(`Are you sure you want to delete "${fileBlock.name}"?`);
      if (confirmDelete) {
        try {
          // If the file has an ID, it means it was already uploaded to the backend
          if (fileBlock.id && fileBlock.fileId) {
            // Delete from backend first
            if (isAssignment) {
              // Delete assignment content item
              await axios.delete(
                `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/delete/${fileBlock.id}`,
                {
                  headers: { token: user.accessToken },
                }
              );
            } else {
              // Delete course content item
              await axios.delete(
                `${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${fileBlock.id}`,
                {
                  headers: { token: user.accessToken },
                }
              );
            }

            // Delete the actual file from storage
            if (fileBlock.fileId) {
              await axios.delete(
                `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${fileBlock.fileId}`,
                {
                  headers: { token: user.accessToken },
                }
              );
            }
          }

          // Remove from local state
          setBlocks(prevBlocks => prevBlocks.filter(block => block.id !== fileBlock.id));
        } catch (error) {
          console.error("Error deleting file:", error);
          alert("Failed to delete file. Please try again.");
        }
      }
    };

    const handleFileOpen = () => {

      const blob = fileBlock.content;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileBlock.name;
      a.click();
      URL.revokeObjectURL(url);
      // const blob = fileBlock.content;

      // // Create a new blob with proper MIME type based on file extension
      // let mimeType = 'application/octet-stream'; // default

      // switch (ext.toLowerCase()) {
      //   case 'pdf':
      //     mimeType = 'application/pdf';
      //     break;
      //   case 'jpg':
      //   case 'jpeg':
      //     mimeType = 'image/jpeg';
      //     break;
      //   case 'png':
      //     mimeType = 'image/png';
      //     break;
      //   case 'gif':
      //     mimeType = 'image/gif';
      //     break;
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
      //   default:
      //     mimeType = 'application/octet-stream';
      // }

      // const blobWithType = new Blob([blob], { type: mimeType });
      // const url = URL.createObjectURL(blobWithType);

      // // Open file in a new tab instead of downloading
      // window.open(url, '_blank');

      // // Clean up the URL object after a delay to prevent memory leaks
      // setTimeout(() => {
      //   URL.revokeObjectURL(url);
      // }, 1000);
    };
    return (
      <div key={fileBlock.id} className="w-full flex items-center gap-2 border border-[rgba(203,213,224,1)] rounded-lg px-4 py-2 mt-2 bg-white cursor-pointer"
        onClick={handleFileOpen}
      >
        <img src={getIcon(ext)} alt={ext} className="rounded-lg flex items-center justify-center font-bold uppercase text-xs" />
        <div className="flex flex-col">
          <span className="font-medium text-sm truncate">
            {safeName.length > 30
              ? safeName.slice(0, 30) + "..."
              : safeName}
          </span>
          <span className="text-xs text-gray-500">
            {typeof fileBlock.size === "string" && fileBlock.size.endsWith("MB")
              ? fileBlock.size
              : (fileBlock.size / (1024)).toFixed(1) + " MB"}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {isAssignment ? (
            <select
              className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded cursor-pointer"
              defaultValue={fileBlock.type}
              onClick={(e) => e.stopPropagation()}  // ⛔ prevent file download
              onChange={(e) => {
                const selectedType = e.target.value;
                setBlocks(prevBlocks =>
                  prevBlocks.map((block, i) =>
                    i === fileBlock.blockIndex
                      ? { ...block, type: selectedType }
                      : block
                  )
                );
              }}
            >
              {ASSIGNMENT_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            // <span className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded">
            //   {assignmentType}
            // </span>
          ) : (
            <select
              className="text-sm text-blue-600 bg-blue-100 px-2 py-1 rounded cursor-pointer"
              defaultValue={fileBlock.type}
              onClick={(e) => e.stopPropagation()}  // ⛔ prevent file download
              onChange={(e) => {
                const selectedType = e.target.value;
                setBlocks(prevBlocks =>
                  prevBlocks.map((block, i) =>
                    i === fileBlock.blockIndex
                      ? { ...block, type: selectedType }
                      : block
                  )
                );
              }}
            >
              {FILE_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          )}
          {!disabled && (
            <button
              onClick={handleDelete}
              className="cursor-pointer text-red-500 hover:text-red-700 p-1 rounded"
              title="Delete file"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  };

  const handleSelectToolbarAction = (action, index) => {
    const updated = [...blocks];

    switch (action) {
      // Block-level formatting: just change block type
      case 'h1':
      case 'h2':
      case 'h3':
        updated[index].type = action;
        break;

      // Inline formatting: just apply without toggle
      case 'bold':
      case 'italic':
      case 'underline': {
        const { range } = selectionToolbar;
        if (!range) return;

        const el = blockRefs.current[updated[index].id];
        if (!el) return;

        document.execCommand(action); // simply apply the format
        updated[index].content = el.innerHTML;
        break;
      }
      default:
        return;
    }

    setBlocks(updated);
    setSelectionToolbar({ show: false, blockIndex: null, range: null });
  };

  const handleSelectAction = (action, index) => {
    const updated = [...blocks];

    const base = {
      ...updated[index],
      content: '',
    };

    switch (action) {
      case 'h1':
      case 'h2':
      case 'h3':
      case 'ul':
      case 'ol':
        updated[index] = { ...base, type: action };
        setBlocks(updated);
        // focus process
        setTimeout(() => {
          const el = blockRefs.current[updated[index].id];
          if (el) {
            el.focus();
            // move cursor to the end
            const range = document.createRange();
            const sel = window.getSelection();
            range.selectNodeContents(el);
            range.collapse(false); // true: front / false: back
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }, 0);
        break;
      case 'image':
        handleImageUpload(index);
        setBlocks(updated);
        break;
      case 'file':
        handleFileUpload(index);
        setBlocks(updated);
        break;
      case 'text':
        updated[index] = { ...base, type: 'text' };
        setBlocks(updated);
        break;
      // ...
      default:
        break;
    }
  };

  const handleImageUpload = (index) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";

    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        const imageBlock = {
          id: uuidv4(),
          type: "image",
          src: reader.result,
          content: file,
        };

        const updated = [...blocks];
        updated.splice(index, 1, imageBlock);              // change with image block
        // Don't create any new text blocks - user wants only one text box
        setBlocks(updated);
        // Removed all setTimeout and focus management related to creating new text blocks.
      };
      reader.readAsDataURL(file);
    };

    input.click();
  };

  const handleFileUpload = (index) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "*/*"; // allow all file types

    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const fileBlock = {
        id: uuidv4(),
        type: isAssignment ? ASSIGNMENT_TYPES[0] : FILE_TYPES[0],
        content: file,
        name: file.name,
        size: (file.size / (1024 * 1024)).toFixed(1) + " MB",
        mime: file.type,
        blockIndex: index
      };

      const updated = [...blocks];
      updated.splice(index, 1, fileBlock);         // replace the existing block with the file block
      // Don't create any new text blocks - user wants only one text box
      setBlocks(updated);
      // Removed all setTimeout and focus management related to creating new text blocks.
    };

    input.click();
  };
  const handleTextSelection = (e, index) => {
    const selection = window.getSelection();
    if (!selection || selection.rangeCount === 0) return;

    const range = selection.getRangeAt(0);
    const selectedText = selection.toString();

    if (selectedText.trim()) {
      setSelectionToolbar({
        show: true,
        blockIndex: index,
        range: range.cloneRange(),
      });
    } else {
      setSelectionToolbar({ show: false, blockIndex: null, range: null });
    }
  };

  // const handleTextSelection = (e, index) => {
  //   const selection = window.getSelection();
  //   if (!selection || selection.isCollapsed) {
  //     setSelectionToolbar({ show: false, blockIndex: null, start: null, end: null });
  //     return;
  //   }

  //   const selectedText = selection.toString();
  //   if (!selectedText.trim()) {
  //     setSelectionToolbar({ show: false, blockIndex: null, start: null, end: null });
  //     return;
  //   }

  //   // block.content 내에서 선택 범위 찾기
  //   const content = blocks[index].content;
  //   const start = content.indexOf(selectedText);
  //   const end = start + selectedText.length;

  //   if (start !== -1) {
  //     setSelectionToolbar({
  //       show: true,
  //       blockIndex: index,
  //       start,
  //       end,
  //     });
  //   } else {
  //     setSelectionToolbar({ show: false, blockIndex: null, start: null, end: null });
  //   }
  // };

  const handleChangeBlock = (index) => {
    const el = blockRefs.current[blocks[index].id];
    if (!el) return;

    const updated = [...blocks];
    updated[index].content = el.innerHTML; // or el.innerText, depending on the purpose
    setBlocks(updated);

    adjustHeight(blocks[index].id);
  };

  const handleEnter = (index) => {
    const newBlock = { id: uuidv4(), type: 'text', content: '<div><br></div>' };
    const updated = [...blocks];
    updated.splice(index + 1, 0, newBlock);
    setBlocks(updated);

    setTimeout(() => {
      const nextId = updated[index + 1].id;
      const nextEl = blockRefs.current[nextId];
      if (nextEl) {
        nextEl.focus();

        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(nextEl);
        range.collapse(true); // true: front / false: back
        sel.removeAllRanges();
        sel.addRange(range);
      }

      adjustHeight(nextId);
    }, 0);
    // Disable creating new blocks on Enter key press
    // User wants to maintain only one text box
    return;
  };
  const placeCaretAtEnd = (el) => {
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };
  const handleKeyDown = (e, index) => {
    const block = blocks[index];
    const el = blockRefs.current[block.id];

    // Show command menu when space is pressed in an empty block
    if (e.key === ' ' && el?.innerText.trim() === '') {
      setCommandMenu({ index, type: 'space' });
    }

    // Show command menu when slash is typed in an empty block
    if (e.key === '/' && el?.innerText.trim() === '') {
      setCommandMenu({ index, type: 'slash' });
    }

    // Close all menus when Escape is pressed
    if (e.key === 'Escape') {
      setCommandMenu({ index: null, type: null });
      setPlusMenu({ index: null });
      setSelectionToolbar({ show: false, blockIndex: null });
    }

    // Allow soft newline with Shift+Enter
    if (e.key === 'Enter' && e.shiftKey) {

      return;
    }

    // Handle Backspace:
    // If the block is empty, either clear its content or remove it
    if (e.key === 'Backspace') {
      const isVisuallyEmpty = el.innerText.replace(/\n/g, '') === ''; // remove \n, leave only space
      // block is empty
      if (isVisuallyEmpty) {
        setCommandMenu({ index: null, type: null });
        // single block
        if (blocks.filter(b => b.type === 'text').length === 0) {
          setTimeout(() => {
            const firstBlock = blocks[0];
            if (firstBlock.type === 'image' || firstBlock.type === 'file' || ASSIGNMENT_TYPES.includes(firstBlock.type) || FILE_TYPES.includes(firstBlock.type)) {
              const updated = [
                {
                  id: uuidv4(),
                  type: 'text',
                  content: '',
                },
                ...blocks
              ];
              setBlocks(updated);
            }
          }, 0);
          return;
        }

        // multiple blocks
        e.preventDefault();
        const updated = [...blocks];
        updated.splice(index, 1);
        setBlocks(updated);

        setTimeout(() => {
          const prevId = updated[Math.max(index - 1, 0)]?.id;
          const prevEl = blockRefs.current[prevId];
          if (prevEl) {
            placeCaretAtEnd(prevEl);
            adjustHeight(prevId);
          }
        }, 0);
      }
    }

    // Move focus to the previous block when ArrowUp is pressed
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevId = blocks[index - 1]?.id;
      blockRefs.current[prevId]?.focus();
    }

    // Move focus to the next block when ArrowDown is pressed
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextId = blocks[index + 1]?.id;
      blockRefs.current[nextId]?.focus();
    }

    // Create a new block when Enter is pressed
    if (e.key === 'Enter') {
      e.preventDefault();
      handleEnter(index);
      // Don't call handleEnter - user wants only one text box
      return;
    }
  };


  return (
    <div className="p-4 w-full">
      {blocks.map((block, index) => (
        <div key={block.id}>
          {/* Only show the "+" and "more" icons for non-file blocks */}
          {!(FILE_TYPES.includes(block.type) || block.type === 'file') && (
            <div className="flex items-center gap-1 ml-[-3.5rem] mb-[-1.7rem]">
              <img className="cursor-pointer" src="/icons/course/add.png" alt="add"
                onClick={() => {
                  if (plusMenu.index === index) {
                    setPlusMenu({ index: null });
                  } else {
                    setPlusMenu({ index });
                  }
                }}
              />
              <img className="cursor-pointer mr-2" src="/icons/course/more2.png" alt="more" />
            </div>
          )}
          <div className="flex items-center ml-[-1rem] relative">
            {/* if content is empty, show ai-start icon */}
            {isPlaceholderVisible(block) && (
              <img className="inline-flex" src="/icons/course/ai-start.png" alt="ai-start" />
            )}
            {selectionToolbar.show && selectionToolbar.blockIndex === index && (
              <SelectionToolbar
                onSelect={(action) => {
                  console.log(`Action selected: ${action}`);
                  handleSelectToolbarAction(action, index);
                  setSelectionToolbar({ show: false, blockIndex: null });
                }}
                onClose={() => setSelectionToolbar({ show: false, blockIndex: null })}
              />
            )}
            {commandMenu.index === index &&
              <CommandMenu
                type={commandMenu.type}
                onSelect={(action) => {
                  console.log(`Action selected: ${action}`);
                  handleSelectAction(action, index);
                  setCommandMenu({ index: null, type: null });
                }}
                onClose={() => setCommandMenu({ index: null, type: null })}
              />
            }
            {plusMenu.index === index && (
              <div className="relative">
                <PlusButtonMenu onSelect={(action) => { console.log(`Action selected: ${action}`); setPlusMenu({ index: null }); }}
                  onClose={() => setPlusMenu({ index: null })}
                />
              </div>
            )}
            {/* <EditableBlock
                key={block.id}
                block={block}
                index={index}
                disabled={disabled}
                blockRefs={blockRefs}
                handleChangeBlock={handleChangeBlock}
                handleKeyDown={handleKeyDown}
                handleTextSelection={handleTextSelection}
            /> */}
            {renderBlock(block, index)}
            {isPlaceholderVisible(block) && (
              <div className="absolute left-8.5 top-2 text-gray-400 pointer-events-none">
                Write, press 'space' for AI, / for commands.
              </div>
            )}
          </div>
        </div>
      ))}
      <FileUploadBox
        blocks={blocks}
        setBlocks={setBlocks}
        isAssignment={isAssignment}
        blockRefs={blockRefs}
        adjustHeight={adjustHeight} />
      {/* bottom fixed file list */}
      {files.length > 0 && (
        <div className="mt-4 pt-4">
          {files.map((fileBlock) => renderFileBlock(fileBlock))}
        </div>
      )}
    </div>
  );
});

export default BlockEditor;