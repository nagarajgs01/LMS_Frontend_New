import React from 'react';
import { Editor } from '@tiptap/react';
import styles from './Toolbar.module.scss';
import {Level} from "@tiptap/extension-heading";

interface ToolbarProps {
  editor: Editor | null;
  disabled?: boolean;
}

const Toolbar: React.FC<ToolbarProps> = ({ editor, disabled }) => {
  if (!editor || disabled) {
    return null;
  }
  
  const headings = [
    { level: 1, label: 'H1', title: 'Header1' },
    { level: 2, label: 'H2', title: 'Header2' },
    { level: 3, label: 'H3', title: 'Header3' },
    { level: 0, label: 'Content', title: 'Content' },
  ];
  
  const toggleLink = () => {
    const previousUrl = editor.getAttributes('link').href;
    const url = window.prompt('Input Link', previousUrl);
    
    if (url === null) {
      return;
    }
    
    if (url === '') {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
      return;
    }
    
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };
  
  return (
    <div className={styles.toolbar}>
      <div className={styles.toolbarGroup}>
        <select
          value={editor.isActive('heading') ? editor.getAttributes('heading').level : 0}
          onChange={(e) => {
            const level = parseInt(e.target.value);
            if (level === 0) {
              editor.chain().focus().setParagraph().run();
            } else {
              editor.chain().focus().toggleHeading({ level: level as Level }).run();
            }
          }}
          className={styles.headingSelect}
        >
          {headings.map((heading) => (
            <option key={heading.level} value={heading.level}>
              {heading.label}
            </option>
          ))}
        </select>
      </div>
      
      <div className={styles.toolbarGroup}>
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={`${styles.button} ${editor.isActive('bold') ? styles.active : ''}`}
          type="button"
          title="Bold(Ctrl+B)"
        >
          <strong>B</strong>
        </button>
        
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={`${styles.button} ${editor.isActive('italic') ? styles.active : ''}`}
          type="button"
          title="Italic(Ctrl+I)"
        >
          <em>I</em>
        </button>
        
        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={`${styles.button} ${editor.isActive('underline') ? styles.active : ''}`}
          type="button"
          title="Underline(Ctrl+U)"
        >
          <u>U</u>
        </button>
        
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={`${styles.button} ${editor.isActive('strike') ? styles.active : ''}`}
          type="button"
          title="Dash"
        >
          <s>S</s>
        </button>
      </div>
      
      <div className={styles.toolbarGroup}>
        <button
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={`${styles.button} ${editor.isActive('bulletList') ? styles.active : ''}`}
          type="button"
          title="UnorderedList"
        >
          • ul
        </button>
        
        <button
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={`${styles.button} ${editor.isActive('orderedList') ? styles.active : ''}`}
          type="button"
          title="OrderedList"
        >
          1. ol
        </button>
        
        <button
          onClick={toggleLink}
          className={`${styles.button} ${editor.isActive('link') ? styles.active : ''}`}
          type="button"
          title="AddLink"
        >
          🔗
        </button>
      </div>
    </div>
  );
};

export default Toolbar;