import {useEffect, useRef, useState} from 'react';
import {v4} from 'uuid';
import {Block} from "../../types";


interface UseBlockEditorProps {
  initialBlocks?: Block[];
  disabled?: boolean;
  isAssignment?: boolean;
}

export const useBlockEditor = ({
                                 initialBlocks
                               }: UseBlockEditorProps) => {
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
    const fileBlocks: Block[] = blocks
      .map((block, index) => {
        
        if (block.type === 'file') {
          return {...block, blockIndex: index};
        }
        return null;
      })
      .filter(Boolean);
    
    setFiles(fileBlocks);
    
    if (blocks.filter(b => b.type === 'text').length === 0) {
      const firstBlock = blocks[0];
      
      if (firstBlock.type !== 'text') {
        setTimeout(() => {
          const updated: Block[] = [
            {id: v4(), type: 'text', content: ''},
            ...blocks
          ];
          setBlocks(updated);
        }, 0);
      }
    }
  }, [blocks]);
  
  const registerRef = (id: string, element: HTMLElement | null) => {
    if (element) {
      blockRefs.current[id] = element;
    }
  };
  
  const adjustHeight = (id: string) => {
    const el = blockRefs.current[id];
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };
  
  return {
    blocks,
    setBlocks,
    files,
    blockRefs,
    registerRef,
    adjustHeight,
  };
};