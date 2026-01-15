import React, {useImperativeHandle, forwardRef} from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import {FILE_TYPES} from "@/sections/course/add-content/course_CRUD_utils";
import {ASSIGNMENT_TYPES} from "@/sections/course/add-content/assignment/assignment_CRUD_utils";

import SelectionToolbar from "@/sections/course/add-content/course-contentModal/commandMenu/selectionToolbar";
import CommandMenu from "@/sections/course/add-content/course-contentModal/commandMenu";
import PlusButtonMenu from "@/sections/course/add-content/course-contentModal/commandMenu/plusButtonMenu";
import FileUploadBox from "./components/FileUploadBox";
import {useBlockEditor} from "./hooks/useBlockEditor";
import {useBlockActions} from "./hooks/useBlockActions";
import TextBlock from "./components/TextBlock";
import FileBlock from "./components/FileBlock";

interface BlockEditorProps {
  initialBlocks?: any[];
  disabled?: boolean;
  isAssignment?: boolean;
  assignmentType?: any;
}

const BlockEditor = forwardRef<any, BlockEditorProps>(({
                                                         initialBlocks,
                                                         disabled,
                                                         isAssignment
                                                       }, ref) => {
  const {t} = useTranslation("course");
  
  const {
    blocks,
    setBlocks,
    files,
    blockRefs,
    registerRef,
    adjustHeight,
    isPlaceholderVisible
  } = useBlockEditor({
    initialBlocks,
    disabled,
    isAssignment
  });
  
  const {
    commandMenu,
    setCommandMenu,
    plusMenu,
    setPlusMenu,
    selectionToolbar,
    setSelectionToolbar,
    handleTextSelection,
    handleSelectToolbarAction,
    handleSelectAction
  } = useBlockActions();
  
  // 暴露方法给父组件
  useImperativeHandle(ref, () => ({
    getBlocks: () => blocks,
    setBlocks: (newBlocks: any[]) => setBlocks(newBlocks),
    clearBlocks: () => setBlocks([{id: window.crypto.randomUUID(), type: 'text', content: '<div><br></div>'}])
  }));
  
  // 处理块内容变更
  const handleChangeBlock = (index: number, content: string) => {
    const updated = [...blocks];
    updated[index].content = content;
    setBlocks(updated);
  };
  
  // 处理键盘事件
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
    
    // 处理回车键
    if (e.key === 'Enter') {
      e.preventDefault();
      handleEnter(index);
    }
    
    // 处理删除键
    if (e.key === 'Backspace') {
      handleBackspace(e, index);
    }
  };
  
  const handleEnter = (index: number) => {
    const newBlock = {
      id: window.crypto.randomUUID(),
      type: 'text',
      content: '<div><br></div>'
    };
    const updated = [...blocks];
    updated.splice(index + 1, 0, newBlock);
    setBlocks(updated);
  };
  
  const handleBackspace = (e: React.KeyboardEvent, index: number) => {
    const block = blocks[index];
    const el = blockRefs.current[block.id];
    
    const isVisuallyEmpty = el?.innerText.replace(/\n/g, '') === '';
    if (isVisuallyEmpty) {
      setCommandMenu({index: null, type: null});
      
      if (blocks.filter(b => b.type === 'text').length === 0) {
        setTimeout(() => {
          const firstBlock = blocks[0];
          if (firstBlock?.type === 'image' || firstBlock?.type === 'file' ||
            ASSIGNMENT_TYPES.includes(firstBlock?.type) || FILE_TYPES.includes(firstBlock?.type)) {
            const updated = [
              {id: window.crypto.randomUUID(), type: 'text', content: ''},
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
    }
  };
  
  // 处理文件类型变更
  const handleFileTypeChange = (index: number, type: string) => {
    setBlocks(prevBlocks =>
      prevBlocks.map((block, i) =>
        i === index
          ? {...block, type}
          : block
      )
    );
  };
  
  // 处理文件删除
  const handleFileDelete = (id: string) => {
    setBlocks(prevBlocks => prevBlocks.filter(block => block.id !== id));
  };
  
  return (
    <div className={styles.editorContainer}>
      {blocks.map((block, index) => {
        if (FILE_TYPES.includes(block.type) ||
          ASSIGNMENT_TYPES.includes(block.type) ||
          block.type === 'file' ||
          block.type === 'image') {
          return null;
        }
        
        return (
          <div key={block.id} className={styles.blockWrapper}>
            <div className={styles.blockActions}>
              <button
                onClick={() => setPlusMenu(plusMenu.index === index ? {index: null} : {index})}
                disabled={disabled}
              >
                <img src="/icons/course/add.png" alt="add"/>
              </button>
              <button disabled={disabled}>
                <img src="/icons/course/more2.png" alt="more"/>
              </button>
            </div>
            
            <div className={styles.blockContent}>
              {isPlaceholderVisible(block) && (
                <img
                  className="inline-flex w-5 h-5"
                  src="/icons/course/ai-start.png"
                  alt="ai-start"
                />
              )}
              
              {selectionToolbar.show && selectionToolbar.blockIndex === index && (
                <SelectionToolbar
                  onSelect={(action) => {
                    handleSelectToolbarAction(action, index, blocks, setBlocks, blockRefs);
                    setSelectionToolbar({show: false, blockIndex: null});
                  }}
                  onClose={() => setSelectionToolbar({show: false, blockIndex: null})}
                />
              )}
              
              {commandMenu.index === index && (
                <CommandMenu
                  type={commandMenu.type}
                  onSelect={(action) => {
                    handleSelectAction(action, index, blocks, setBlocks, blockRefs, isAssignment);
                    setCommandMenu({index: null, type: null});
                  }}
                  onClose={() => setCommandMenu({index: null, type: null})}
                />
              )}
              
              {plusMenu.index === index && (
                <div className="relative">
                  <PlusButtonMenu
                    onSelect={() => setPlusMenu({index: null})}
                    onClose={() => setPlusMenu({index: null})}
                  />
                </div>
              )}
              
              <TextBlock
                block={block}
                disabled={disabled}
                placeholder={t("blockEditor.placeholder")}
                onChange={(content) => handleChangeBlock(index, content)}
                onKeyDown={handleKeyDown}
                onMouseUp={handleTextSelection}
                registerRef={registerRef}
                index={index}
                adjustHeight={adjustHeight}
              />
              
              {isPlaceholderVisible(block) && (
                <div className={styles.placeholder}>
                  {t("blockEditor.placeholder")}
                </div>
              )}
            </div>
          </div>
        );
      })}
      
      <FileUploadBox
        blocks={blocks}
        setBlocks={setBlocks}
        isAssignment={isAssignment}
        blockRefs={blockRefs}
        adjustHeight={adjustHeight}
      />
      
      {files.length > 0 && (
        <div className={styles.filesSection}>
          {files.map((fileBlock) => (
            <FileBlock
              key={fileBlock.id}
              block={fileBlock}
              index={fileBlock.blockIndex!}
              isAssignment={isAssignment}
              disabled={disabled}
              onDelete={handleFileDelete}
              onTypeChange={handleFileTypeChange}
            />
          ))}
        </div>
      )}
    </div>
  );
});

export default BlockEditor;