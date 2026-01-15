import {useState, useRef, useEffect} from 'react';
import {v4} from 'uuid';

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
    const fileBlocks = blocks
      .map((block, index) => {
        const FILE_TYPES = ['pdf', 'doc', 'docx', 'ppt', 'pptx'];
        const ASSIGNMENT_TYPES = ['homework', 'quiz', 'exam'];
        
        if (FILE_TYPES.includes(block.type) ||
          ASSIGNMENT_TYPES.includes(block.type) ||
          block.type === 'file') {
          return {...block, blockIndex: index};
        }
        return null;
      })
      .filter(Boolean) as Block[];
    
    setFiles(fileBlocks);
    
    // 确保至少有一个文本块
    if (blocks.filter(b => b.type === 'text').length === 0) {
      const firstBlock = blocks[0];
      const FILE_TYPES = ['pdf', 'doc', 'docx', 'ppt', 'pptx'];
      const ASSIGNMENT_TYPES = ['homework', 'quiz', 'exam'];
      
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
  
  const isPlaceholderVisible = (block: Block) => {
    return block.content === "" || block.content === "<div><br></div>";
  };
  
  return {
    blocks,
    setBlocks,
    files,
    blockRefs,
    registerRef,
    adjustHeight,
    isPlaceholderVisible
  };
};