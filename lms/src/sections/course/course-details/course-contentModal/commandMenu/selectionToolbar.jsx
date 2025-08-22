
const SelectionToolbar = ({ onAction }) => {
    return (
    <div
      className="absolute z-20 min-w-[14rem] justify-center flex items-center gap-2 bg-white border rounded-full shadow px-3 py-1 text-sm"
    >
      <button onClick={() => onAction('ai')}>🤖 Ask AI</button>
      <button onClick={() => onAction('color')}>🎨 Color</button>
      <button onClick={() => onAction('bold')}><b>B</b></button>
      <button onClick={() => onAction('italic')}><i>I</i></button>
      <button onClick={() => onAction('underline')}><u>U</u></button>
      <button onClick={() => onAction('link')}>🔗</button>
    </div>
  );
};

export default SelectionToolbar;