import React from 'react';
import {useTranslation} from 'react-i18next';
import styles from '../../styles.module.scss';
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";
import {CourseUnit} from "@/pages/CourseEditPage/types";

const CourseUnitManager: React.FC = () => {
  const {t} = useTranslation("course");
  const s = useCourseUnitsStore();
  
  return (
    <div className={styles.courseUnitsCategory}>
      <div className={styles.courseNameContainer}>
        <textarea
          value={""}
          onClick={() => {
            s.setActiveUnitIndex(null)
          }}
          placeholder={t("addContent.courseNamePlaceholder")}
          className={styles.courseNameInput}
          rows={1}
        />
        <img
          src="/icons/course/edit-2.png"
          alt="edit-icon"
          className={styles.editIcon}
        />
      </div>
      
      <div className={styles.horizontalDivider}></div>
      
      <div className={styles.courseUnitsListContainer}>
        {s.units.map((unit, index) => {
          const originalIndex = s.units.indexOf(unit);
          
          return (
            <CourseUnitComponent
              key={unit.id || originalIndex}
              unit={unit}
              originalIndex={originalIndex}
              visibleIndex={index}
              isActive={s.activeUnitIndex === originalIndex}
              isLast={index === s.units.length - 1}
              onSelect={() => {
                s.setActiveUnitIndex(originalIndex);
              }}
              onUpdate={(field: string, value: any) => s.updateUnit(originalIndex, {[field]: value})}
              onDelete={() => {
                s.removeUnit(originalIndex);
              }}
              onAddUnit={s.addUnit}
              t={t}
            />
          );
        })}
      </div>
    </div>
  );
};

interface CourseUnitProps {
  unit: CourseUnit;
  originalIndex: number;
  visibleIndex: number;
  isActive: boolean;
  isLast: boolean;
  onSelect: () => void;
  onUpdate: (field: string, value: any) => void;
  onDelete: () => void;
  onAddUnit: () => void;
  t: (key: string) => string;
}

const CourseUnitComponent: React.FC<CourseUnitProps> = ({
                                                          isActive,
                                                          isLast,
                                                          onSelect,
                                                          onDelete,
                                                          onAddUnit,
                                                          t
                                                        }) => {
  return (
    <div
      className={`${styles.courseUnitsItem} ${isActive ? styles.active : ""}`}
      onClick={onSelect}
    >
      <div className={styles.courseUnitsItemHeader}>
      </div>
      
      <button
        className={styles.deleteUnitButton}
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <img src="/icons/trash.png" alt="delete-unit"/>
      </button>
      
      {isLast && (
        <button
          className={styles.addUnitButton}
          onClick={(e) => {
            e.stopPropagation();
            onAddUnit();
          }}
        >
          <span>+</span>
        </button>
      )}
    </div>
  );
};

export default CourseUnitManager;