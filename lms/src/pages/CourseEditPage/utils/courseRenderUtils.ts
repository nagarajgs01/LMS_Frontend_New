export const renderBlock = (block: any) => {
  if (!block) return '';
  
  if (block.type === "image") {
    return `<img class="max-w-full w-auto h-auto max-h-[10rem]" style="max-width: 100%; height: auto;" src="${block.src}" alt="${block.alt || ''}" />`;
  }
  
  return block.content || '';
};

export const renderUnitContent = (content: any) => {
  if (!content) {
    return `<div class="w-full h-full resize-none border-none bg-transparent focus:outline-none text-gray-400 placeholder-gray-400">Add a content</div>`;
  }
  
  if (content.type === "image") {
    return `<img class="max-w-full w-auto h-auto max-h-[10rem]" style="max-width: 100%; height: auto;" src="${content.src}" alt="${content.alt || ''}" />`;
  }
  
  return content.content || '';
};