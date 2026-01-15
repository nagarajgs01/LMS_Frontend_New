import React, {useImperativeHandle, forwardRef, useState, useRef, useEffect} from 'react';
import {v4} from 'uuid';
import axios from 'axios';
import {useTranslation} from "react-i18next";
import {useAuth} from "@/contexts/AuthContext";
import {FILE_TYPES} from "@/sections/course/add-content/course_CRUD_utils";
import {ASSIGNMENT_TYPES} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";
import SelectionToolbar from "@/sections/course/add-content/course-contentModal/commandMenu/selectionToolbar";
import CommandMenu from "@/sections/course/add-content/course-contentModal/commandMenu";
import PlusButtonMenu from "@/sections/course/add-content/course-contentModal/commandMenu/plusButtonMenu";
import FileUploadBox from "./components/FileUploadBox";

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_ASSIGNMENT_API_DOMAIN_NAME;

interface Block {
  id: string;
  type: string;
  content: any;
  name?: string;
  size?: string;
  mime?: string;
  src?: string;
  fileId?: string;
  blockIndex?: number;
}

interface BlockEditorProps {
  initialBlocks?: Block[];
  disabled?: boolean;
  isAssignment?: boolean;
  assignmentType?: any;
}

interface MenuState {
  index: number | null;
  type?: string | null;
}

interface SelectionState {
  show: boolean;
  blockIndex: number | null;
  range?: any;
}

const BlockEditor = forwardRef<any, BlockEditorProps>(({
                                                         initialBlocks,
                                                         disabled,
                                                         isAssignment,
                                                         assignmentType
                                                       }, ref) => {
  const {user} = useAuth();
  const {t} = useTranslation("course");
  
  const [commandMenu, setCommandMenu] = useState<MenuState>({index: null, type: null});
  const [plusMenu, setPlusMenu] = useState<MenuState>({index: null});
  const [selectionToolbar, setSelectionToolbar] = useState<SelectionState>({show: false, blockIndex: null});
  const [blocks, setBlocks] = useState<Block[]>(() => {
    return initialBlocks ?? [{id: v4(), type: 'text', content: '<div><br></div>'}];
  });
  const [files, setFiles] = useState<Block[]>([]);
  const blockRefs = useRef<Record<string, HTMLElement>>({});
  
  useEffect(() => {
    if (initialBlocks) {
      setBlocks(initialBlocks);
    }
  }, [initialBlocks]);
  
  useEffect(() => {
    const fileBlocks = blocks
      .map((block, index) => {
        if (FILE_TYPES.includes(block.type) || ASSIGNMENT_TYPES.includes(block.type) || block.type === 'file') {
          return {...block, blockIndex: index};
        }
        return null;
      })
      .filter(Boolean) as Block[];
    
    setFiles(fileBlocks);
    
    if (blocks.filter(b => b.type === 'text').length === 0) {
      const firstBlock = blocks[0];
      if (firstBlock?.type === 'image' || firstBlock?.type === 'file' ||
        ASSIGNMENT_TYPES.includes(firstBlock?.type) || FILE_TYPES.includes(firstBlock?.type)) {
        setTimeout(() => {
          const updated = [
            {id: v4(), type: 'text', content: ''},
            ...blocks
          ];
          setBlocks(updated);
        }, 0);
      }
    }
  }, [blocks]);
  
  useImperativeHandle(ref, () => ({
    getBlocks: () => blocks,
    setBlocks: (newBlocks: Block[]) => setBlocks(newBlocks),
    clearBlocks: () => setBlocks([{id: v4(), type: 'text', content: '<div><br></div>'}])
  }));
  
  const isPlaceholderVisible = (block: Block) => {
    return block.content === "" || block.content === "<div><br></div>";
  };
  
  const adjustHeight = (id: string) => {
    const el = blockRefs.current[id];
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };
  
  const getIcon = (type: string) => {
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
  
  const renderBlock = (block: Block, index: number) => {
    if (FILE_TYPES.includes(block.type) || ASSIGNMENT_TYPES.includes(block.type) || block.type === 'file') {
      return null;
    }
    
    const commonProps: any = {
      contentEditable: !disabled,
      suppressContentEditableWarning: true,
      ref: (el: HTMLElement | null) => {
        if (el) {
          blockRefs.current[block.id] = el;
          if (el.innerHTML.trim() === '') {
            el.innerHTML = block.content;
          }
          if (block.type === 'text' && el.innerHTML !== block.content) {
            el.innerHTML = block.content;
          }
        }
      },
      className: "w-full min-h-[1.5rem] rounded p-2 focus:outline-none overflow-hidden transition-all duration-200 hover:bg-gray-50",
      onInput: (e: React.FormEvent) => handleChangeBlock(index, (e.target as HTMLElement).innerHTML),
      onKeyDown: (e: React.KeyboardEvent) => handleKeyDown(e, index),
      onMouseUp: (e: React.MouseEvent) => handleTextSelection(e, index),
      'data-placeholder': t("blockEditor.placeholder"),
    };
    
    switch (block.type) {
      case "h1":
        return <h1 key={block.id} {...commonProps}
                   className={`${commonProps.className} text-3xl font-bold text-gray-900`}/>;
      case "h2":
        return <h2 key={block.id} {...commonProps}
                   className={`${commonProps.className} text-2xl font-semibold text-gray-800`}/>;
      case "h3":
        return <h3 key={block.id} {...commonProps}
                   className={`${commonProps.className} text-xl font-medium text-gray-700`}/>;
      case "ul":
        return <ul key={block.id} {...commonProps}
                   className={`${commonProps.className} list-disc pl-6 text-gray-700`}/>;
      case "ol":
        return <ol key={block.id} {...commonProps}
                   className={`${commonProps.className} list-decimal pl-6 text-gray-700`}/>;
      case "image":
        return (
          <div key={block.id} className="my-3">
            <img
              src={block.src}
              alt="Uploaded"
              className="max-w-full h-auto rounded-lg shadow-sm border border-gray-200"
            />
          </div>
        );
      default:
        return <div key={block.id} {...commonProps} className={`${commonProps.className} text-gray-800`}/>;
    }
  };
  
  const renderFileBlock = (fileBlock: Block) => {
    const ext = fileBlock.name?.split('.').pop()?.toUpperCase() || '';
    
    const handleDelete = async (e: React.MouseEvent) => {
      e.stopPropagation();
      const confirmDelete = window.confirm(t("blockEditor.confirmDeleteFile", {name: fileBlock.name}));
      if (!confirmDelete) return;
      
      try {
        if (fileBlock.id && fileBlock.fileId) {
          if (isAssignment) {
            await axios.delete(
              `${VITE_ASSIGNMENT_API_DOMAIN}/assignmentContentItem/delete/${fileBlock.id}`,
              {headers: {token: user?.accessToken}}
            );
          } else {
            await axios.delete(
              `${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${fileBlock.id}`,
              {headers: {token: user?.accessToken}}
            );
          }
          
          if (fileBlock.fileId) {
            await axios.delete(
              `${VITE_COURSE_API_DOMAIN}/diskFiles/delete/${fileBlock.fileId}`,
              {headers: {token: user?.accessToken}}
            );
          }
        }
        
        setBlocks(prevBlocks => prevBlocks.filter(block => block.id !== fileBlock.id));
      } catch (error) {
        console.error("Error deleting file:", error);
        alert(t("blockEditor.deleteFileFailed"));
      }
    };
    
    const handleFileOpen = () => {
      const blob = fileBlock.content;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileBlock.name || "download";
      a.click();
      URL.revokeObjectURL(url);
    };
    
    return (
      <div key={fileBlock.id}
           className="w-full flex items-center gap-3 border border-gray-300 rounded-lg px-4 py-3 mt-2 bg-white hover:bg-gray-50 transition-colors duration-200 cursor-pointer"
           onClick={handleFileOpen}>
        <img src={getIcon(ext)} alt={ext} className="w-8 h-8 object-contain"/>
        <div className="flex flex-col flex-1 min-w-0">
          <span className="font-medium text-sm truncate">
            {fileBlock.name && fileBlock.name.length > 30 ? `${fileBlock.name.slice(0, 30)}...` : fileBlock.name}
          </span>
          <span className="text-xs text-gray-500 mt-0.5">
            {typeof fileBlock.size === "string" && fileBlock.size.endsWith("MB")
              ? fileBlock.size
              : `${(Number(fileBlock.size) / 1024).toFixed(1)} MB`}
          </span>
        </div>
        <div className="ml-auto flex items-center gap-2">
          {isAssignment ? (
            <select
              className="text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded cursor-pointer hover:bg-blue-100 transition-colors border border-blue-200"
              defaultValue={fileBlock.type}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                setBlocks(prevBlocks =>
                  prevBlocks.map((block, i) =>
                    i === fileBlock.blockIndex
                      ? {...block, type: e.target.value}
                      : block
                  )
                );
              }}
            >
              {ASSIGNMENT_TYPES.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
          ) : (
            <select
              className="text-sm text-blue-600 bg-blue-50 px-3 py-1.5 rounded cursor-pointer hover:bg-blue-100 transition-colors border border-blue-200"
              defaultValue={fileBlock.type}
              onClick={(e) => e.stopPropagation()}
              onChange={(e) => {
                setBlocks(prevBlocks =>
                  prevBlocks.map((block, i) =>
                    i === fileBlock.blockIndex
                      ? {...block, type: e.target.value}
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
              className="cursor-pointer text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-full transition-colors"
              title={t("blockEditor.deleteFileTitle")}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
            </button>
          )}
        </div>
      </div>
    );
  };
  
  const handleSelectToolbarAction = (action: string, index: number) => {
    const updated = [...blocks];
    
    switch (action) {
      case 'h1':
      case 'h2':
      case 'h3':
        updated[index].type = action;
        break;
      
      case 'bold':
      case 'italic':
      case 'underline': {
        const {range} = selectionToolbar;
        if (!range) return;
        
        const el = blockRefs.current[updated[index].id];
        if (!el) return;
        
        document.execCommand(action);
        updated[index].content = el.innerHTML;
        break;
      }
      default:
        return;
    }
    
    setBlocks(updated);
    setSelectionToolbar({show: false, blockIndex: null, range: null});
  };
  
  const handleSelectAction = (action: string, index: number) => {
    const updated = [...blocks];
    const base = {...updated[index], content: ''};
    
    switch (action) {
      case 'h1':
      case 'h2':
      case 'h3':
      case 'ul':
      case 'ol':
        updated[index] = {...base, type: action};
        setBlocks(updated);
        setTimeout(() => {
          const el = blockRefs.current[updated[index].id];
          if (el) {
            el.focus();
            const range = document.createRange();
            const sel = window.getSelection();
            range.selectNodeContents(el);
            range.collapse(false);
            sel.removeAllRanges();
            sel.addRange(range);
          }
        }, 0);
        break;
      case 'image':
        handleImageUpload(index);
        break;
      case 'file':
        handleFileUpload(index);
        break;
      case 'text':
        updated[index] = {...base, type: 'text'};
        setBlocks(updated);
        break;
      default:
        break;
    }
  };
  
  const handleImageUpload = (index: number) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;
      
      const reader = new FileReader();
      reader.onload = () => {
        const imageBlock: Block = {
          id: v4(),
          type: "image",
          src: reader.result as string,
          content: file,
        };
        
        const updated = [...blocks];
        updated.splice(index, 1, imageBlock);
        setBlocks(updated);
      };
      reader.readAsDataURL(file);
    };
    
    input.click();
  };
  
  const handleFileUpload = (index: number) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "*/*";
    
    input.onchange = (e: Event) => {
      const target = e.target as HTMLInputElement;
      const file = target.files?.[0];
      if (!file) return;
      
      const fileBlock: Block = {
        id: v4(),
        type: isAssignment ? ASSIGNMENT_TYPES[0] : FILE_TYPES[0],
        content: file,
        name: file.name,
        size: `${(file.size / (1024 * 1024)).toFixed(1)} MB`,
        mime: file.type,
        blockIndex: index
      };
      
      const updated = [...blocks];
      updated.splice(index, 1, fileBlock);
      setBlocks(updated);
    };
    
    input.click();
  };
  
  const handleTextSelection = (_e: React.MouseEvent, index: number) => {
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
      setSelectionToolbar({show: false, blockIndex: null, range: null});
    }
  };
  
  const handleChangeBlock = (index: number, content: string) => {
    const el = blockRefs.current[blocks[index].id];
    if (!el) return;
    
    const updated = [...blocks];
    updated[index].content = content;
    setBlocks(updated);
    adjustHeight(blocks[index].id);
  };
  
  const handleEnter = (index: number) => {
    const newBlock: Block = {id: v4(), type: 'text', content: '<div><br></div>'};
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
        range.collapse(true);
        sel.removeAllRanges();
        sel.addRange(range);
      }
      adjustHeight(nextId);
    }, 0);
  };
  
  const placeCaretAtEnd = (el: HTMLElement) => {
    el.focus();
    const range = document.createRange();
    range.selectNodeContents(el);
    range.collapse(false);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  };
  
  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
    const block = blocks[index];
    const el = blockRefs.current[block.id];
    
    if (e.key === ' ' && el?.innerText.trim() === '') {
      setCommandMenu({index, type: 'space'});
    }
    
    if (e.key === '/' && el?.innerText.trim() === '') {
      setCommandMenu({index, type: 'slash'});
    }
    
    if (e.key === 'Escape') {
      setCommandMenu({index: null, type: null});
      setPlusMenu({index: null});
      setSelectionToolbar({show: false, blockIndex: null});
    }
    
    if (e.key === 'Enter' && e.shiftKey) {
      return;
    }
    
    if (e.key === 'Backspace') {
      const isVisuallyEmpty = el?.innerText.replace(/\n/g, '') === '';
      if (isVisuallyEmpty) {
        setCommandMenu({index: null, type: null});
        
        if (blocks.filter(b => b.type === 'text').length === 0) {
          setTimeout(() => {
            const firstBlock = blocks[0];
            if (firstBlock?.type === 'image' || firstBlock?.type === 'file' ||
              ASSIGNMENT_TYPES.includes(firstBlock?.type) || FILE_TYPES.includes(firstBlock?.type)) {
              const updated = [
                {id: v4(), type: 'text', content: ''},
                ...blocks
              ];
              setBlocks(updated);
            }
          }, 0);
          return;
        }
        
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
    
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevId = blocks[index - 1]?.id;
      blockRefs.current[prevId]?.focus();
    }
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextId = blocks[index + 1]?.id;
      blockRefs.current[nextId]?.focus();
    }
    
    if (e.key === 'Enter') {
      e.preventDefault();
      handleEnter(index);
    }
  };
  
  return (
    <div className="p-4 w-full bg-white rounded-lg">
      {blocks.map((block, index) => (
        <div key={block.id} className="group relative">
          {!(FILE_TYPES.includes(block.type) || block.type === 'file') && (
            <div
              className="flex items-center gap-1 ml-[-3.5rem] mb-[-1.7rem] opacity-0 group-hover:opacity-100 transition-opacity">
              <img
                className="cursor-pointer hover:opacity-80 transition-opacity w-5 h-5"
                src="/icons/course/add.png"
                alt="add"
                onClick={() => setPlusMenu(plusMenu.index === index ? {index: null} : {index})}
              />
              <img className="cursor-pointer hover:opacity-80 transition-opacity w-5 h-5" src="/icons/course/more2.png"
                   alt="more"/>
            </div>
          )}
          <div className="flex items-center ml-[-1rem] relative">
            {isPlaceholderVisible(block) && (
              <img className="inline-flex w-5 h-5" src="/icons/course/ai-start.png" alt="ai-start"/>
            )}
            {selectionToolbar.show && selectionToolbar.blockIndex === index && (
              <SelectionToolbar
                onSelect={(action) => {
                  handleSelectToolbarAction(action, index);
                  setSelectionToolbar({show: false, blockIndex: null});
                }}
                onClose={() => setSelectionToolbar({show: false, blockIndex: null})}
              />
            )}
            {commandMenu.index === index &&
              <CommandMenu
                type={commandMenu.type}
                onSelect={(action) => {
                  handleSelectAction(action, index);
                  setCommandMenu({index: null, type: null});
                }}
                onClose={() => setCommandMenu({index: null, type: null})}
              />
            }
            {plusMenu.index === index && (
              <div className="relative">
                <PlusButtonMenu
                  onSelect={() => {
                    setPlusMenu({index: null});
                  }}
                  onClose={() => setPlusMenu({index: null})}
                />
              </div>
            )}
            {renderBlock(block, index)}
            {isPlaceholderVisible(block) && (
              <div className="absolute left-8.5 top-2 text-gray-400 pointer-events-none">
                {t("blockEditor.placeholder")}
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
        adjustHeight={adjustHeight}
      />
      {files.length > 0 && (
        <div className="mt-6 pt-4 border-t border-gray-200">
          {files.map((fileBlock) => renderFileBlock(fileBlock))}
        </div>
      )}
    </div>
  );
});

export default BlockEditor;