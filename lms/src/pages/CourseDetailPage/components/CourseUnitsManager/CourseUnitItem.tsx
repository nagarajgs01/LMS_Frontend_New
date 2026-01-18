import {CourseUnit} from "../../types";
import React from "react";
import styles from "./CourseUnitItem.module.scss";
import {IconButton} from "@/components/IconButton";

const getUnitNumber = (index: number) => {
  return (index + 1).toString().padStart(2, '0');
};

const getAssignmentCount = (unit: CourseUnit) => {
  return unit.assignments?.length || 0;
};

interface CourseUnitItemProps {
  unit: CourseUnit;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  t: (key: string) => string;
}

export const CourseUnitItem: React.FC<CourseUnitItemProps> = ({
                                                                unit,
                                                                index,
                                                                isActive,
                                                                onSelect,
                                                                onDelete,
                                                                t
                                                              }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (window.confirm(t('addContent.confirmDeleteWeek'))) {  // 修复：原为 course.confirmDeleteUnit
      onDelete();
    }
  };
  
  return (
    <div
      className={`${styles.unitItem} ${isActive ? styles.active : ''}`}
      onClick={onSelect}
    >
      <div className={styles.unitIndex}>
        {getUnitNumber(index)}
      </div>
      <div className={styles.unitContent}>
        <h4 className={styles.unitTitle}>
          {unit.name || `${t('addContent.weekLabel')} ${index + 1}`}
        </h4>
        <p className={styles.unitDescription}>
          {unit.description || ''}
          {getAssignmentCount(unit) > 0 && (
            <>
              {' • '}
              {getAssignmentCount(unit)} {t('detail.assignments')}
            </>
          )}
        </p>
      </div>
      <div className={styles.unitActions}>
        <IconButton
          type={"delete"}
          onClick={handleDelete}
          title={t('card.deleteCourse')}
        />
      </div>
    </div>
  );
};