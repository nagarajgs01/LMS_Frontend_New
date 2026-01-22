import React from "react";
import styles from "./AssignmentInfoRow.module.scss";

interface AssignmentInfoRowProps {
  icon: string;
  label: string;
  alt: string;
  children: React.ReactNode;
}

export const AssignmentInfoRow: React.FC<AssignmentInfoRowProps> = ({
                                                                      icon,
                                                                      label,
                                                                      alt,
                                                                      children,
                                                                    }) => (
  <div className={styles.formRow}>
    <div className={styles.formLabel}>
      <img src={icon} className={styles.labelIcon} alt={alt}/>
      <span>{label}</span>
    </div>
    <div className={styles.formControl}>
      {children}
    </div>
  </div>
);