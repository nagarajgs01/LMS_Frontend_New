import React, {useRef, useEffect} from 'react';
import styles from './TextBlock.module.scss';

interface TextBlockProps {
  block: {
    id: string;
    type: string;
    content: string;
  };
  disabled?: boolean;
  placeholder: string;
  onChange: (content: string) => void;
  onKeyDown: (e: React.KeyboardEvent, index: number) => void;
  onMouseUp: (e: React.MouseEvent, index: number) => void;
  registerRef: (id: string, element: HTMLElement | null) => void;
  index: number;
  adjustHeight: (id: string) => void;
}

const TextBlock: React.FC<TextBlockProps> = ({
                                               block,
                                               disabled,
                                               placeholder,
                                               onChange,
                                               onKeyDown,
                                               onMouseUp,
                                               registerRef,
                                               index,
                                               adjustHeight
                                             }) => {
  const elementRef = useRef<HTMLElement>(null);
  
  useEffect(() => {
    if (elementRef.current) {
      registerRef(block.id, elementRef.current);
      
      if (elementRef.current.innerHTML.trim() === '') {
        elementRef.current.innerHTML = block.content;
      }
      
      if (block.type === 'text' && elementRef.current.innerHTML !== block.content) {
        elementRef.current.innerHTML = block.content;
      }
      
      adjustHeight(block.id);
    }
  }, [block.id, block.content, block.type, registerRef, adjustHeight]);
  
  const handleInput = (e: React.FormEvent) => {
    const content = (e.target as HTMLElement).innerHTML;
    onChange(content);
    adjustHeight(block.id);
  };
  
  const getClassName = () => {
    const baseClass = styles.textBlock;
    switch (block.type) {
      case 'h1':
        return `${baseClass} ${styles.h1}`;
      case 'h2':
        return `${baseClass} ${styles.h2}`;
      case 'h3':
        return `${baseClass} ${styles.h3}`;
      case 'ul':
        return `${baseClass} ${styles.ul}`;
      case 'ol':
        return `${baseClass} ${styles.ol}`;
      default:
        return `${baseClass} ${styles.paragraph}`;
    }
  };
  
  const commonProps = {
    contentEditable: !disabled,
    suppressContentEditableWarning: true,
    ref: elementRef,
    className: getClassName(),
    onInput: handleInput,
    onKeyDown: (e: React.KeyboardEvent) => onKeyDown(e, index),
    onMouseUp: (e: React.MouseEvent) => onMouseUp(e, index),
    'data-placeholder': placeholder,
  };
  
  switch (block.type) {
    case 'h1':
      return <h1 {...commonProps} />;
    case 'h2':
      return <h2 {...commonProps} />;
    case 'h3':
      return <h3 {...commonProps} />;
    case 'ul':
      return <ul {...commonProps} />;
    case 'ol':
      return <ol {...commonProps} />;
    default:
      return <div {...commonProps} />;
  }
};

export default TextBlock;