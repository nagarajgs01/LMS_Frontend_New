import React from 'react';
import {useTranslation} from 'react-i18next';
import {useCourseUnitsStore} from '@/pages/CourseEditPage/store/useCourseUnitsStore';
import {CourseUnit} from '@/pages/CourseEditPage/types';
import styles from './styles.module.scss';

const getUnitNumber = (index: number) => {
  return (index + 1).toString().padStart(2, '0');
};

const getAssignmentCount = (unit: CourseUnit) => {
  return unit.assignments?.length || 0;
};

const CourseUnitManager: React.FC = () => {
  const {t} = useTranslation("course");
  const store = useCourseUnitsStore();
  
  const handleCourseSelect = () => {
    store.setActiveUnitIndex(null);
  };
  
  return (
    <div className={styles.sidebar}>
      <div
        className={`${styles.courseHeader} ${store.activeUnitIndex === null ? styles.active : ''}`}
        onClick={handleCourseSelect}
      >
        <div className={styles.courseHeaderContent}>
          <div className={styles.courseIcon}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/>
              <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>
            </svg>
          </div>
          <div className={styles.courseInfo}>
            <h3 className={styles.courseName}>
              {store.courseInfo.name || t('addContent.placeholderCourseName')}
            </h3>
            <div className={styles.courseMeta}>
              <span className={styles.unitCount}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <path d="M3 3h18v18H3zM8 7v10M16 7v10"/>
                </svg>
                {store.courseUnits.length} {store.courseUnits.length === 1 ? t('card.weeksSingular') : t('card.weeksPlural')}
              </span>
              {store.courseInfo.courseCode && (
                <>
                  <span>•</span>
                  <span>{store.courseInfo.courseCode}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
      
      <div className={styles.divider}/>
      
      <div className={styles.unitsContainer}>
        {store.courseUnits.length > 0 ? (
          <div className={styles.unitsList}>
            {store.courseUnits.map((unit, index) => (
              <CourseUnitItem
                key={unit.id || index}
                unit={unit}
                index={index}
                isActive={store.activeUnitIndex === index}
                onSelect={() => store.setActiveUnitIndex(index)}
                onDelete={() => store.removeUnit(index)}
                t={t}
              />
            ))}
          </div>
        ) : (
          <div className={styles.emptyState}>
            <div className={styles.emptyIcon}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path
                  d="M8 7V3m8 4V3M9 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4m-6-4 2 2 4-4"/>
              </svg>
            </div>
            <p className={styles.emptyText}>
              {t('list.noCourses')}
            </p>
          </div>
        )}
      </div>
      
      <div className={styles.addUnitSection}>
        <button
          className={styles.addUnitButton}
          onClick={() => store.addUnit()}
        >
          <span className={styles.addIcon}>+</span>
          {t('schedule.addNew')}
        </button>
      </div>
    </div>
  );
};

interface CourseUnitItemProps {
  unit: CourseUnit;
  index: number;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  t: (key: string) => string;
}

const CourseUnitItem: React.FC<CourseUnitItemProps> = ({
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
        <button
          className={`${styles.actionButton} ${styles.delete}`}
          onClick={handleDelete}
          title={t('card.deleteCourse')}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </div>
    </div>
  );
};
export default CourseUnitManager;