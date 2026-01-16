import React from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import RichTextEditor from "@/components/RichTextEditor";

const BlockEditor: React.FC = () => {
  const {t} = useTranslation("course");
  
  return (
    <div className={styles.editorContainer}>
      <RichTextEditor
        content={""}
        placeholder={t("blockEditor.placeholder")}
        onChange={(content: string) => console.log(content)}
      />
      
      {/*<FileSection*/}
      {/*  blocks={blocks}*/}
      {/*  setBlocks={setBlocks}*/}
      {/*  isAssignment={isAssignment}*/}
      {/*  blockRefs={blockRefs}*/}
      {/*  adjustHeight={adjustHeight}*/}
      {/*  onFileDelete={handleFileDelete}*/}
      {/*  onFileTypeChange={handleFileTypeChange}*/}
      {/*/>*/}
    </div>
  );
}

export default BlockEditor;