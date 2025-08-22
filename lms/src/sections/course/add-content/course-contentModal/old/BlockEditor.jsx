import React, { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import CommandMenu from './commandMenu';
import PlusButtonMenu from './commandMenu/plusButtonMenu';
import SelectionToolbar from './commandMenu/selectionToolbar';

function BlockEditor() {
  const [commandMenu, setCommandMenu] = useState({ index: null, type: null }); 
  const [plusMenu, setPlusMenu] = useState({ index: null });
  const [selectionToolbar, setSelectionToolbar] = useState({ show: false, blockIndex: null });
  const [blocks, setBlocks] = useState([
    { id: uuidv4(), type: 'text', content: '<div><br></div>' }
  ]);
  const isPlaceholderVisible = (el) => {
    if (!el) return true;
    const html = el.innerHTML.trim();
    return html === '' || html === '<br>';
  };

  const blockRefs = useRef({});

  const adjustHeight = (id) => {
    const el = blockRefs.current[id];
    if (el) {
      el.style.height = 'auto';
      el.style.height = `${el.scrollHeight}px`;
    }
  };

  const handleTextSelection = (e, index) => {
    const textarea = e.target;
    const selection = textarea.value.substring(textarea.selectionStart, textarea.selectionEnd);
    if (selection.trim()) {
  
      setSelectionToolbar({
        show: true,
        blockIndex: index,
      });
    } else {
      setSelectionToolbar({ show: false, blockIndex: null });
    }
  };

  // const handleChangeBlock = (index, newContent) => {
  //   const updated = [...blocks];
  //   updated[index].content = newContent;
  //   setBlocks(updated);

  //   const id = updated[index].id;
  //   adjustHeight(id);
  // };
  const handleChangeBlock = (index) => {
    const el = blockRefs.current[blocks[index].id];
    if (!el) return;
  
    const updated = [...blocks];
    updated[index].content = el.innerHTML; // 또는 el.innerText, 사용 목적에 따라 선택
    setBlocks(updated);
  
    adjustHeight(blocks[index].id);
  };

  const handleEnter = (index) => {
    const newBlock = { id: uuidv4(), type: 'text', content: '<div><br></div>' };
    const updated = [...blocks];
    updated.splice(index + 1, 0, newBlock);
    setBlocks(updated);
  
    // DOM이 업데이트된 이후에 focus + 커서를 맨 앞으로 이동
    setTimeout(() => {
      const nextId = updated[index + 1].id;
      const nextEl = blockRefs.current[nextId];
      if (nextEl) {
        nextEl.focus();
  
        // 커서를 맨 끝으로 옮기기 (또는 맨 앞으로도 가능)
        const range = document.createRange();
        const sel = window.getSelection();
        range.selectNodeContents(nextEl);
        range.collapse(true); // true: 앞 / false: 뒤
        sel.removeAllRanges();
        sel.addRange(range);
      }
  
      adjustHeight(nextId);
    }, 0);
  };

  // const handleEnter = (index) => {
  //   const newBlock = { id: uuidv4(), type: 'text', content: '' };
  //   const updated = [...blocks];
  //   updated.splice(index + 1, 0, newBlock);
  //   setBlocks(updated);

  //   setTimeout(() => {
  //     const nextId = updated[index + 1].id;
  //     blockRefs.current[nextId]?.focus();
  //     adjustHeight(nextId);
  //   }, 0);
  // };

  // const handleKeyDown = (e, index) => {
  //   const el = blockRefs.current[blocks[index].id];

  //   if (e.key === ' ' && blocks[index].content === "") {
  //     setCommandMenu({ index, type: "space" }); 
  //   }
    
  //   if (e.key === '/' && blocks[index].content === "") {
  //     setCommandMenu({ index, type: "slash" });
  //   }

  //   if (e.key === 'Escape') {
  //     setCommandMenu({ index: null, type: null });
  //   }

  //   if (e.key === 'Enter' && e.shiftKey) return;

  //   // if (e.key === 'Backspace' && blocks[index].content === '') {
  //   //   e.preventDefault();
  //   //   setCommandMenu({ index: null, type: null });
  //   //   if (blocks.length === 1) return;

  //   //   const updated = [...blocks];
  //   //   updated.splice(index, 1);
  //   //   setBlocks(updated);

  //   //   setTimeout(() => {
  //   //     const prevId = updated[Math.max(index - 1, 0)]?.id;
  //   //     blockRefs.current[prevId]?.focus();
  //   //     adjustHeight(prevId);
  //   //   }, 0);
  //   // }

  //   if (e.key === 'Backspace' && el?.innerText.trim() === '') {
  //     e.preventDefault();
  //     setCommandMenu({ index: null, type: null });
    
  //     if (blocks.length === 1) {
  //       el.innerHTML = '';  
  //       return;
  //     }
    
  //     const updated = [...blocks];
  //     updated.splice(index, 1);
  //     setBlocks(updated);
    
  //     setTimeout(() => {
  //       const prevId = updated[Math.max(index - 1, 0)]?.id;
  //       blockRefs.current[prevId]?.focus();
  //       adjustHeight(prevId);
  //     }, 0);
  //   }

  //   if (e.key === 'ArrowUp') {
  //     e.preventDefault();
  //     const prevId = blocks[index - 1]?.id;
  //     blockRefs.current[prevId]?.focus();
  //   }

  //   if (e.key === 'ArrowDown') {
  //     e.preventDefault();
  //     const nextId = blocks[index + 1]?.id;
  //     blockRefs.current[nextId]?.focus();
  //   }

  //   if (e.key === 'Enter') {
  //     e.preventDefault();
  //     handleEnter(index);
  //   }
  // };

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
      console.log(el.innerText);
      const isVisuallyEmpty = el.innerText.replace(/\n/g, '') === ''; // remove \n, leave only space
    
      // block is empty
      if (isVisuallyEmpty) {
        setCommandMenu({ index: null, type: null });
    

          // single block
        if (blocks.length === 1) {
          setTimeout(() => {
            const stillExists = blockRefs.current[block.id];
            const html = stillExists?.innerHTML.trim();
            if (html !== '' && html !== '<br>') {
              stillExists.innerHTML = '';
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
          blockRefs.current[prevId]?.focus();
          adjustHeight(prevId);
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
    }
  };
  

  useEffect(() => {
    blocks.forEach((block) => adjustHeight(block.id));
  }, []);

  // useEffect(() => {
  //   const serializedBlocks = blocks.map((block) => {
  //     const el = blockRefs.current[block.id];
  //     return {
  //       id: block.id,
  //       type: block.type,
  //       html: el?.innerHTML || '',
  //     };
  //   });
  
  //   console.log("🧾 Serialized Content:", serializedBlocks);
  // }, [blocks]);

  return (
    <div className="p-4 w-full">
      {blocks.map((block, index) => (
        <div key={block.id}>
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
          <div className="flex items-center ml-[-1rem] relative">
            {/* if content is empty, show ai-start icon */}
            {isPlaceholderVisible(blockRefs.current[block.id]) && (
              <img className="inline-flex" src="/icons/course/ai-start.png" alt="ai-start" />
            )}
            {commandMenu.index === index && 
                <CommandMenu
                type={commandMenu.type}
                onSelect={(action) => {
                  console.log(`Action selected: ${action}`);
                  setCommandMenu({ index: null, type: null });
                }}
                onClose={() => setCommandMenu({ index: null, type: null })}
              />
            }
            {plusMenu.index === index && (
              <div className="relative">
                <PlusButtonMenu onSelect={(action) => { console.log(`Action selected: ${action}`); setPlusMenu({ index: null });} }
                onClose={() => setPlusMenu({ index: null })}
                />
              </div>
            )}
            {selectionToolbar.show && (
              <div className="relative">
                  <SelectionToolbar
                    onAction={(action) => {
                      console.log("Selected Action:", action);
                      setSelectionToolbar({ show: false, blockIndex: null });
                    }}
                  />
              </div>
            )}
            {/* <textarea
              ref={(el) => (blockRefs.current[block.id] = el)}
              className="w-full resize-none rounded p-2 focus:outline-none overflow-hidden"
              value={block.content}
              onChange={(e) => handleChangeBlock(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onMouseUp={(e) => handleTextSelection(e, index)}
              placeholder="Write, press 'space' for Al, / for commands."
              rows={1}
            /> */}
            <div
              contentEditable
              suppressContentEditableWarning
              ref={(el) => (blockRefs.current[block.id] = el)}
              className="w-full min-h-[1.5rem] rounded p-2 focus:outline-none overflow-hidden"
              onInput={(e) => handleChangeBlock(index, e.currentTarget.innerHTML)}
              onKeyDown={(e) => handleKeyDown(e, index)}
              onMouseUp={(e) => handleTextSelection(e, index)}
              //  {...(block.content === "" ? { dangerouslySetInnerHTML: { __html: "<br>" } } : {})}
              data-placeholder="Write, press 'space' for AI, / for commands."
            />
            {isPlaceholderVisible(blockRefs.current[block.id]) && (
              <div className="absolute left-8.5 top-2 text-gray-400 pointer-events-none">
                Write, press 'space' for AI, / for commands.
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export default BlockEditor;