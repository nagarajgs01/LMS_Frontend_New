import React from "react";
import styles from "./InfoRow.module.scss";

interface InfoRowProps {
  icon: string;
  label: string;
  alt: string;
  children: React.ReactNode;
}

export const InfoRow: React.FC<InfoRowProps> = ({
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