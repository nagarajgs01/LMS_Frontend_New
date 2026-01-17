import React from "react";
import styles from "./index.module.scss";

interface DeleteButtonProps {
  onClick: React.MouseEventHandler<HTMLButtonElement>;
  title: string;
  width?: number;
}

export const DeleteButton: React.FC<DeleteButtonProps> = ({
                                                            onClick,
                                                            title,
                                                            width = 24
                                                          }) => {
  const iconWidth = `${Math.round(width * 2 / 3)}`;
  return (
    <button
      className={`${styles.actionButton} ${styles.delete}`}
      onClick={onClick}
      title={title}
    >
      <svg width={iconWidth} height={iconWidth} viewBox={`0 0 ${width} ${width}`} fill="none" stroke="currentColor">
        <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
      </svg>
    </button>
  )
}