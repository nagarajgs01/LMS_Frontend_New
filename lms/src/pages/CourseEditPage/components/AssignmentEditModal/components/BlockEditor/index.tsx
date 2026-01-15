import React, {forwardRef, useImperativeHandle} from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';

import {useBlockEditor} from "./hooks/useBlockEditor";
import TextBlock from "./components/TextBlock";
import {Block, BlockType} from "../../components/types";
import FileSection from "./components/FileSection";

interface BlockEditorProps {
  initialBlocks?: any[];
  disabled?: boolean;
  isAssignment?: boolean;
  assignmentType?: any;
}

const BlockEditor: React.ForwardRefRenderFunction<HTMLInputElement, BlockEditorProps>
  = forwardRef<any, BlockEditorProps>(({
                                         initialBlocks,
                                         disabled,
                                         isAssignment
                                       }, ref) => {
  const {t} = useTranslation("course");
  
  const {
    blocks,
    setBlocks,
    blockRefs,
    adjustHeight
  } = useBlockEditor({
    initialBlocks,
    disabled,
    isAssignment
  });
  
  useImperativeHandle(ref, () => ({
    getBlocks: () => blocks,
    setBlocks: (newBlocks: any[]) => setBlocks(newBlocks),
    clearBlocks: () => setBlocks([{
      id: window.crypto.randomUUID(),
      type: 'text',
      content: '<div><br></div>'
    }])
  }));
  
  const handleFileTypeChange = (index: number, type: BlockType) => {
    setBlocks(prevBlocks =>
      prevBlocks.map((block, i) =>
        i === index
          ? {...block, type}
          : block
      )
    );
  };
  
  const handleFileDelete = (id: string) => {
    setBlocks(prevBlocks => prevBlocks.filter(block => block.id !== id));
  };
  blocks.filter(block =>
    block.type !== 'file' && block.type !== 'image'
  );
  
  return (
    <div className={styles.editorContainer}>
      <TextBlock
        content={blocks.map(b => b.content).join('\n')}
        placeholder={t("blockEditor.placeholder")}
        onChange={(content: string) => console.log(content)}
      />
      
      <FileSection
        blocks={blocks}
        setBlocks={setBlocks}
        isAssignment={isAssignment}
        blockRefs={blockRefs}
        adjustHeight={adjustHeight}
        onFileDelete={handleFileDelete}
        onFileTypeChange={handleFileTypeChange}
        disabled={disabled}
      />
    </div>
  );
});

export default BlockEditor;