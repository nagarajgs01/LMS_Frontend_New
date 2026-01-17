import React, {useState} from 'react';
import {useTranslation} from 'react-i18next';
import styles from './styles.module.scss';
import {useCourseEditStore} from "@/pages/CourseEditPage/store/useCourseEditStore";
import RichTextEditor from "@/components/RichTextEditor";
import {ChevronDown, ChevronUp} from "lucide-react";

export const CourseInfoEditor: React.FC = () => {
  const {t} = useTranslation('course');
  const {courseInfo, setCourseInfo} = useCourseEditStore();
  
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
              onChange={(e) => setCourseInfo({courseCode: e.target.value})}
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
              onChange={(e) => setCourseInfo({name: e.target.value})}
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
              onChange={(e) => setCourseInfo({school: e.target.value})}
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
              onChange={(e) => setCourseInfo({semester: e.target.value})}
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
              onChange={(e) => setCourseInfo({teacherName: e.target.value})}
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
              onChange={(e) => setCourseInfo({teacherEmail: e.target.value})}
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
              onChange={(e) => setCourseInfo({teacherPhone: e.target.value})}
              className={styles.textInput}
              placeholder="1234567890"
            />
          </div>
        </div>
      </CollapsibleSection>
      
      <CollapsibleSection title={t('form.courseDescription')}>
        <RichTextEditor
          content={courseInfo.contents}
          onChange={() => {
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