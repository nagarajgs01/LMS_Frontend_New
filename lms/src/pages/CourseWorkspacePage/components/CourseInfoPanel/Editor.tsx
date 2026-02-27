import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './Editor.module.scss';
import { RichTextEditor } from "@/components/RichTextEditor";
import { FileSection } from "@/components/FileSection";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useCourseWorkspaceStore } from "../../stores/useCourseWorkspaceStore";
import { PropertyRow } from "@/components/PropertyRow";
import { PropertyForm } from "@/components/PropertyForm";
import { FileView } from "@/types/file";

export const Editor: React.FC = () => {
  const { t } = useTranslation('course');
  const {
    course,
    updateCourse,
    courseFiles,
    newCourseFiles,
    addCourseFile,
    removeCourseFile,
    stagedFileDeletes,
    stageFileDelete,
  } = useCourseWorkspaceStore();

  const allFileViews: FileView[] = useMemo(() => {
    const newViews = newCourseFiles.map((file, index) => ({
      id: -(index + 1),
      filename: file.name,
      mimeType: file.type,
      fileSize: file.size,
      updatedAt: new Date(),
    }));

    const existingFiltered = courseFiles.filter((f) => !stagedFileDeletes.has(f.id));

    return [...existingFiltered, ...newViews];
  }, [courseFiles, newCourseFiles, stagedFileDeletes]);

  return (
    <div className={styles.courseInfoEditor}>
      <PropertyForm title={t('form.basicInfo')} columns={2}>
        <PropertyRow title={t('form.courseCode')}>
          <input
            type="text"
            value={course.courseCode}
            onChange={(e) => updateCourse({ courseCode: e.target.value })}
            className={styles.textInput}
            placeholder="CS101"
          />
        </PropertyRow>

        <PropertyRow title={t('form.courseName')}>
          <input
            type="text"
            value={course.name}
            onChange={(e) => updateCourse({ name: e.target.value })}
            className={styles.textInput}
            placeholder={t('form.courseNamePlaceholder')}
          />
        </PropertyRow>

        <PropertyRow title={t('form.school')}>
          <input
            type="text"
            value={course.school}
            onChange={(e) => updateCourse({ school: e.target.value })}
            className={styles.textInput}
            placeholder={t('form.schoolPlaceholder')}
          />
        </PropertyRow>

        <PropertyRow title={t('form.semester')}>
          <input
            type="text"
            value={course.semester}
            onChange={(e) => updateCourse({ semester: e.target.value })}
            className={styles.textInput}
            placeholder="2024 Spring"
          />
        </PropertyRow>
      </PropertyForm>

      <PropertyForm title={t('form.teacherInfo')}>
        <PropertyRow title={t('form.teacherName')}>
          <input
            type="text"
            value={course.teacherName}
            onChange={(e) => updateCourse({ teacherName: e.target.value })}
            className={styles.textInput}
            placeholder={t('form.teacherNamePlaceholder')}
          />
        </PropertyRow>

        <PropertyRow title={t('form.teacherEmail')}>
          <input
            type="email"
            value={course.teacherEmail}
            onChange={(e) => updateCourse({ teacherEmail: e.target.value })}
            className={styles.textInput}
            placeholder="teacher@example.com"
          />
        </PropertyRow>

        <PropertyRow title={t('form.teacherPhone')}>
          <input
            type="tel"
            value={course.teacherPhone}
            onChange={(e) => updateCourse({ teacherPhone: e.target.value })}
            className={styles.textInput}
            placeholder="1234567890"
          />
        </PropertyRow>
      </PropertyForm>

      <CollapsibleSection title={t('form.courseDescription')}>
        <RichTextEditor
          content={course.description}
          onChange={(content) => {
            updateCourse({ description: content });
          }}
          placeholder={t('form.descriptionPlaceholder')}
        />
      </CollapsibleSection>

      <PropertyForm title={t('form.courseFiles')} transparent={true}>
        <FileSection
          files={allFileViews}
          uploadFunction={async (file: File, abortSignal: AbortSignal) => {
            addCourseFile(file);
            return -(newCourseFiles.length + 1);
          }}
          onUploaded={() => { }}
          onDelete={(file) => {
            if (file.id < 0) {
              const index = newCourseFiles.findIndex((_f, i) => -(i + 1) === file.id);
              if (index !== -1) removeCourseFile(index);
            } else {
              stageFileDelete(file.id);
            }
          }}
        />
      </PropertyForm>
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
          {isExpanded ? <ChevronUp size={20} /> : <ChevronDown size={20} />}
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