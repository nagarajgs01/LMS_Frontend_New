import React from 'react';
import ReactMarkdown from 'react-markdown';
import {useTranslation} from 'react-i18next';
import styles from './styles.module.scss';
import {useCourseEditStore} from "@/pages/CourseEditPage/store/useCourseEditStore";

export const CourseInfoDisplay: React.FC = () => {
  const {t} = useTranslation("course");
  const {courseInfo} = useCourseEditStore();
  
  const formatCourseName = (code: string, name: string) => {
    if (name.startsWith(`[${code}]`)) {
      return name;
    }
    return `[${code}] ${name}`;
  };
  
  return (
    <div className={styles.courseInfoDisplay}>
      <div className={styles.headerCard}>
        <div className={styles.courseHeader}>
          <h1 className={styles.courseTitle}>
            {formatCourseName(courseInfo.courseCode, courseInfo.name)}
          </h1>
          <div className={styles.courseMeta}>
            <span className={styles.courseCode}>{courseInfo.courseCode}</span>
            <span className={styles.separator}>•</span>
            <span className={styles.semester}>{courseInfo.semester}</span>
            <span className={styles.separator}>•</span>
            <span className={styles.school}>{courseInfo.school}</span>
          </div>
        </div>
      </div>
      
      <div className={styles.infoSection}>
        <h3 className={styles.sectionTitle}>{t('display.teacherInfo')}</h3>
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{t('display.teacherName')}:</span>
            <span className={styles.infoValue}>{courseInfo.teacherName}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{t('display.teacherEmail')}:</span>
            <a href={`mailto:${courseInfo.teacherEmail}`} className={styles.infoLink}>
              {courseInfo.teacherEmail}
            </a>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{t('display.teacherPhone')}:</span>
            <a href={`tel:${courseInfo.teacherPhone}`} className={styles.infoLink}>
              {courseInfo.teacherPhone}
            </a>
          </div>
        </div>
      </div>
      
      <div className={styles.infoSection}>
        <h3 className={styles.sectionTitle}>{t('display.courseDescription')}</h3>
        <div className={styles.markdownContent}>
          {courseInfo.contents ? (
            <ReactMarkdown>{courseInfo.contents}</ReactMarkdown>
          ) : (
            <p className={styles.noContent}>{t('display.noDescription')}</p>
          )}
        </div>
      </div>
    </div>
  );
};