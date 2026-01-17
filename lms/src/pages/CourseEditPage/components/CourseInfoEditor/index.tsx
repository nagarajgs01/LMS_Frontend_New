import React from 'react';
import {useTranslation} from 'react-i18next';
import styles from './styles.module.scss';
import {useCourseEditStore} from "@/pages/CourseEditPage/store/useCourseEditStore";
import RichTextEditor from "@/components/RichTextEditor";

export const CourseInfoEditor: React.FC = () => {
  const {t} = useTranslation("course");
  const {courseInfo, setCourseInfo} = useCourseEditStore();
  
  return (
    <div className={styles.courseInfoEditor}>
      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>{t('form.basicInfo')}</h3>
        
        <div className={styles.formGrid}>
          <label className={styles.formLabel}>
            {t('form.courseCode')}
            <input
              type="text"
              value={courseInfo.courseCode}
              onChange={(e) => setCourseInfo({courseCode: e.target.value})}
              className={styles.textInput}
              placeholder="CS101"
            />
          </label>
          
          <label className={styles.formLabel}>
            {t('form.courseName')}
            <input
              type="text"
              value={courseInfo.name}
              onChange={(e) => setCourseInfo({name: e.target.value})}
              className={styles.textInput}
              placeholder={t('form.courseNamePlaceholder')}
            />
          </label>
          
          <label className={styles.formLabel}>
            {t('form.school')}
            <input
              type="text"
              value={courseInfo.school}
              onChange={(e) => setCourseInfo({school: e.target.value})}
              className={styles.textInput}
              placeholder={t('form.schoolPlaceholder')}
            />
          </label>
          
          <label className={styles.formLabel}>
            {t('form.semester')}
            <input
              type="text"
              value={courseInfo.semester}
              onChange={(e) => setCourseInfo({semester: e.target.value})}
              className={styles.textInput}
              placeholder="2024 Spring"
            />
          </label>
        </div>
      </div>
      
      <div className={styles.formSection}>
        <h3 className={styles.sectionTitle}>{t('form.teacherInfo')}</h3>
        
        <div className={styles.formGrid}>
          <label className={styles.formLabel}>
            {t('form.teacherName')}
            <input
              type="text"
              value={courseInfo.teacherName}
              onChange={(e) => setCourseInfo({teacherName: e.target.value})}
              className={styles.textInput}
              placeholder={t('form.teacherNamePlaceholder')}
            />
          </label>
          
          <label className={styles.formLabel}>
            {t('form.teacherEmail')}
            <input
              type="email"
              value={courseInfo.teacherEmail}
              onChange={(e) => setCourseInfo({teacherEmail: e.target.value})}
              className={styles.textInput}
              placeholder="teacher@example.com"
            />
          </label>
          
          <label className={styles.formLabel}>
            {t('form.teacherPhone')}
            <input
              type="tel"
              value={courseInfo.teacherPhone}
              onChange={(e) => setCourseInfo({teacherPhone: e.target.value})}
              className={styles.textInput}
              placeholder="1234567890"
            />
          </label>
        </div>
      </div>
      
      <div className={styles.richEditorSection}>
        <h3 className={styles.sectionTitle}>
          {t('form.courseDescription')}
          <span className={styles.markdownHint}>
            {t('form.markdownSupported')}
          </span>
        </h3>
        
        <RichTextEditor
          content={courseInfo.contents}
          onChange={() => {}}
          placeholder={t('form.descriptionPlaceholder')}
        />
      </div>
    </div>
  );
};