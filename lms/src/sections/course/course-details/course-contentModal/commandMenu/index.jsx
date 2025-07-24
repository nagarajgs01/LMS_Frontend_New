import SpaceCommandMenu from "./spaceCommandMenu";
import SlashCommandMenu from "./slashCommandMenu";

const CommandMenu = ({ type, onSelect, onClose }) => {
    if (type === "space") {
      return (
        <SpaceCommandMenu onSelect={onSelect} onClose={onClose} />
      );
    } else if (type === "slash") {
      return (
        <SlashCommandMenu onSelect={onSelect} onClose={onClose} />
      );
    }
    return null;
  };
  
  export default CommandMenu;