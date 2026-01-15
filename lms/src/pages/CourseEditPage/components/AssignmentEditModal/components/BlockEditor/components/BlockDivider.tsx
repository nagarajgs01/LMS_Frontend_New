import React, { useState } from 'react';
import styles from './BlockDivider.module.scss';

interface BlockDividerProps {
  onAddClick?: () => void;
  disabled?: boolean;
}

const BlockDivider: React.FC<BlockDividerProps> = ({
                                                     onAddClick,
                                                     disabled
                                                   }) => {
  const [isHovering, setIsHovering] = useState(false);
  
  const handleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!disabled && onAddClick) {
      onAddClick();
    }
  };
  
  return (
    <div
      className={styles.dividerWrapper}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div className={`${styles.dividerLine} ${isHovering ? styles.hovered : ''}`} />
      <button
        className={`${styles.addButton} ${isHovering ? styles.visible : ''}`}
        onClick={handleClick}
        disabled={disabled}
        aria-label="添加内容"
        type="button"
      >
        <svg
          width="14"
          height="14"
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={styles.plusIcon}
        >
          <path
            d="M8 1V15M1 8H15"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </svg>
      </button>
    </div>
  );
};

export default BlockDivider;