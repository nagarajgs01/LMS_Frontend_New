import React, {useState} from 'react';

interface MenuState {
  index: number | null;
  type?: string | null;
}

interface SelectionState {
  show: boolean;
  blockIndex: number | null;
  range?: any;
}

export const useBlockActions = () => {
  const [commandMenu, setCommandMenu] = useState<MenuState>({index: null, type: null});
  const [plusMenu, setPlusMenu] = useState<MenuState>({index: null});
  const [selectionToolbar, setSelectionToolbar] = useState<SelectionState>({
    show: false,
    blockIndex: null
  });
  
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
  
  const handleSelectToolbarAction = (
    action: string,
    index: number,
    blocks: any[],
    setBlocks: (blocks: any[]) => void,
    blockRefs: React.RefObject<Record<string, HTMLElement>>
  ) => {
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
        
        const el = blockRefs.current?.[updated[index].id];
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
  
  const handleSelectAction = (
    action: string,
    index: number,
    blocks: any[],
    setBlocks: (blocks: any[]) => void,
    blockRefs: React.RefObject<Record<string, HTMLElement>>
  ) => {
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
          const el = blockRefs.current?.[updated[index].id];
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
        break;
      case 'file':
        break;
      case 'text':
        updated[index] = {...base, type: 'text'};
        setBlocks(updated);
        break;
      default:
        break;
    }
  };
  
  return {
    commandMenu,
    setCommandMenu,
    plusMenu,
    setPlusMenu,
    selectionToolbar,
    setSelectionToolbar,
    handleTextSelection,
    handleSelectToolbarAction,
    handleSelectAction
  };
};