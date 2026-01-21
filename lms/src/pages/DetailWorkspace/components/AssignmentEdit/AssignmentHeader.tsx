import React from "react";
import styles from "./AssignmentHeader.module.scss";

interface AssignmentHeaderProps {
  title: string;
  onTitleChange: (title: string) => void;
  placeholder: string;
}

export const AssignmentHeader: React.FC<AssignmentHeaderProps> = ({
                                                                    title,
                                                                    onTitleChange,
                                                                    placeholder,
                                                                  }) => (
  <div className={styles.titleContainer}>
    <input
      type="text"
      value={title}
      onChange={(e) => onTitleChange(e.target.value)}
      placeholder={placeholder}
      className={styles.titleInput}
      maxLength={200}
    />
    {title.length > 180 && (
      <div className={styles.charCount}>
        {title.length}/200
      </div>
    )}
  </div>
);