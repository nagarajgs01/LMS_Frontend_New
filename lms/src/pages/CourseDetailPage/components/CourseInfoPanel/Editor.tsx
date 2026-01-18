import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import styles from './Editor.module.scss';
import RichTextEditor from "@/components/RichTextEditor";
import {ChevronDown, ChevronUp} from "lucide-react";
import {useCourseDetail} from "@/pages/CourseDetailPage/contexts/useCourseDetail";

export const Editor: React.FC = () => {
  const {t} = useTranslation('course');
  const {useCourseEditStore} = useCourseDetail();
  const {courseInfo, updateCourseInfo} = useCourseEditStore();
  
  return (
    <div className={styles.courseInfoEditor}>
      <CollapsibleSection title={t('form.basicInfo')}>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.courseCode')}
            </label>
            <input
              type="text"
              value={courseInfo.courseCode}
              onChange={(e) => updateCourseInfo({courseCode: e.target.value})}
              className={styles.textInput}
              placeholder="CS101"
            />
          </div>
          
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.courseName')}
            </label>
            <input
              type="text"
              value={courseInfo.name}
              onChange={(e) => updateCourseInfo({name: e.target.value})}
              className={styles.textInput}
              placeholder={t('form.courseNamePlaceholder')}
            />
          </div>
          
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.school')}
            </label>
            <input
              type="text"
              value={courseInfo.school}
              onChange={(e) => updateCourseInfo({school: e.target.value})}
              className={styles.textInput}
              placeholder={t('form.schoolPlaceholder')}
            />
          </div>
          
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.semester')}
            </label>
            <input
              type="text"
              value={courseInfo.semester}
              onChange={(e) => updateCourseInfo({semester: e.target.value})}
              className={styles.textInput}
              placeholder="2024 Spring"
            />
          </div>
        </div>
      </CollapsibleSection>
      
      <CollapsibleSection title={t('form.teacherInfo')}>
        <div className={styles.formGrid}>
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.teacherName')}
            </label>
            <input
              type="text"
              value={courseInfo.teacherName}
              onChange={(e) => updateCourseInfo({teacherName: e.target.value})}
              className={styles.textInput}
              placeholder={t('form.teacherNamePlaceholder')}
            />
          </div>
          
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.teacherEmail')}
            </label>
            <input
              type="email"
              value={courseInfo.teacherEmail}
              onChange={(e) => updateCourseInfo({teacherEmail: e.target.value})}
              className={styles.textInput}
              placeholder="teacher@example.com"
            />
          </div>
          
          <div className={styles.formField}>
            <label className={styles.formLabel}>
              {t('form.teacherPhone')}
            </label>
            <input
              type="tel"
              value={courseInfo.teacherPhone}
              onChange={(e) => updateCourseInfo({teacherPhone: e.target.value})}
              className={styles.textInput}
              placeholder="1234567890"
            />
          </div>
        </div>
      </CollapsibleSection>
      
      <CollapsibleSection title={t('form.courseDescription')}>
        <RichTextEditor
          content={courseInfo.description}
          onChange={(content) => {
            updateCourseInfo({description: content});
          }}
          placeholder={t('form.descriptionPlaceholder')}
        />
      </CollapsibleSection>
    </div>
  );
};

interface CollapsibleSectionProps {
  title: string;
  children: React.ReactNode;
}

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
                                                                 title,
                                                                 children
                                                               }) => {
  const [isExpanded, setIsExpanded] = useState(true);
  
  return (
    <div className={`${styles.collapsibleSection}`}>
      <div
        className={styles.collapsibleHeader}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <h3 className={styles.sectionTitle}>{title}</h3>
        <button
          type="button"
          className={styles.toggleButton}
          aria-label={isExpanded ? 'fold' : 'expand'}
        >
          {isExpanded ? <ChevronUp size={20}/> : <ChevronDown size={20}/>}
        </button>
      </div>
      
      <div
        className={`${styles.collapsibleContent} ${isExpanded ? styles.expanded : styles.collapsed}`}
        aria-hidden={!isExpanded}
      >
        {children}
      </div>
    </div>
  );
};