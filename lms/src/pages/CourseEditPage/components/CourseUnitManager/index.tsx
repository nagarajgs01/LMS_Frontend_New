import React, {useRef, useEffect} from 'react';
import {useTranslation} from 'react-i18next';
import styles from './styles.module.scss';
import {useCourseEdit} from "@/pages/CourseEditPage/hooks/useCourseEdit";
import {renderUnitContent} from "@/pages/CourseEditPage/utils/courseRenderUtils";

const CourseUnitManager = () => {
  const {t} = useTranslation("course");
  const {
    activeIndex,
    setActiveIndex,
    setIsCourseContent,
    courseDetails,
    courseInfo,
    updateCourseDetail,
    handleClickCourseTitle
  } = useCourseEdit();
  
  const courseNameRef = useRef<HTMLTextAreaElement>(null);
  const courseUnitsRef = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    if (courseNameRef.current) {
      courseNameRef.current.style.height = "auto";
      courseNameRef.current.style.height = `${courseNameRef.current.scrollHeight}px`;
    }
  }, [courseInfo.name]);
  
  const handleAddUnit = () => {
    const visibleCount = courseDetails.filter(d => d.status !== "D").length;
    const newUnit = {
      name: `WEEK ${visibleCount + 1}`,
      description: "",
      title: "",
      contents: [],
      assignments: [],
      status: "N",
    };
    
    
  };
  
  const visibleUnits = courseDetails.filter(detail => detail.status !== "D");
  
  return (
    <div className={styles.courseUnitsCategory}>
      <div className={styles.courseNameContainer}>
        <textarea
          ref={courseNameRef}
          value={courseInfo.name}
          onClick={handleClickCourseTitle}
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
      
      <div className={styles.unitsSkills}>
        <p>{t("addContent.weeksLabel", {count: courseInfo.units})}</p>
      </div>
      
      <div className={styles.horizontalDivider}></div>
      
      <div className={styles.courseUnitsListContainer} ref={courseUnitsRef}>
        {visibleUnits.map((unit, index) => (
          <CourseUnit
            key={index}
            unit={unit}
            index={index}
            isActive={activeIndex === index}
            isLast={index === visibleUnits.length - 1}
            onSelect={() => {
              setActiveIndex(index);
              setIsCourseContent(false);
            }}
            onUpdate={(field, value) => updateCourseDetail(index, field, value)}
            onDelete={() => {}}
            onAddUnit={handleAddUnit}
            t={t}
          />
        ))}
      </div>
    </div>
  );
};

interface CourseUnitProps {
  unit: any;
  index: number;
  isActive: boolean;
  isLast: boolean;
  onSelect: () => void;
  onUpdate: (field: string, value: any) => void;
  onDelete: () => void;
  onAddUnit: () => void;
  t: (key: string) => string;
}

const CourseUnit: React.FC<CourseUnitProps> = ({
                                                 unit,
                                                 isActive,
                                                 isLast,
                                                 onSelect,
                                                 onUpdate,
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
        <input
          type="text"
          value={unit.name}
          onChange={(e) => onUpdate("name", e.target.value)}
          className={`${styles.unitInput} ${unit.name === "" ? styles.placeholderText : ""}`}
          placeholder={t("addContent.unitPlaceholder")}
        />
        <div
          className={styles.unitContent}
          dangerouslySetInnerHTML={{__html: renderUnitContent(unit.contents[0])}}
        />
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