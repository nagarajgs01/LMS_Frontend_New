import React, {useCallback} from 'react';
import ReactMarkdown from 'react-markdown';
import {useTranslation} from 'react-i18next';
import styles from './Display.module.scss';
import {useCourseWorkspaceStore} from "../../stores/useCourseWorkspaceStore";
import {FileBlock} from "@/components/FileSection/FileBlock";
import {FileView} from "@/types/file";
import {V2ApiClient8083} from "@/apis/v2-api-client-8083";

export const Display: React.FC = () => {
  const {t} = useTranslation("course");
  const {course, courseFiles} = useCourseWorkspaceStore();

  const handleFileOpen = useCallback(async (file: FileView) => {
    try {
      const response = await V2ApiClient8083.getClient().get(
        `/v2/courses/download/courseFile`,
        { params: { fileId: file.id }, responseType: "blob" },
      );
      const blob = new Blob([response.data], { type: file.mimeType });
      const url = URL.createObjectURL(blob);

      const isPdf =
        file.mimeType === "application/pdf" ||
        file.filename?.toLowerCase().endsWith(".pdf");

      if (isPdf) {
        window.open(url, "_blank");
      } else {
        const a = document.createElement("a");
        a.href = url;
        a.download = file.filename || "download";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
      }

      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      console.error("Failed to download course file:", err);
    }
  }, []);

  const handleFileDownload = useCallback(async (file: FileView) => {
    try {
      const response = await V2ApiClient8083.getClient().get(
        `/v2/courses/download/courseFile`,
        { params: { fileId: file.id }, responseType: "blob" },
      );
      const blob = new Blob([response.data], { type: file.mimeType });
      const url = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = file.filename || "download";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);

      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      console.error("Failed to download course file:", err);
    }
  }, []);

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
            {formatCourseName(course.courseCode, course.name)}
          </h1>
          <div className={styles.courseMeta}>
            <span className={styles.courseCode}>{course.id}</span>
            <span className={styles.separator}>•</span>
            <span className={styles.semester}>{course.semester}</span>
            <span className={styles.separator}>•</span>
            <span className={styles.school}>{course.school}</span>
          </div>
        </div>
      </div>
      
      <div className={styles.infoSection}>
        <h3 className={styles.sectionTitle}>{t('display.teacherInfo')}</h3>
        <div className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{t('display.teacherName')}:</span>
            <span className={styles.infoValue}>{course.teacherName}</span>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{t('display.teacherEmail')}:</span>
            <a href={`mailto:${course.teacherEmail}`} className={styles.infoLink}>
              {course.teacherEmail}
            </a>
          </div>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>{t('display.teacherPhone')}:</span>
            <a href={`tel:${course.teacherPhone}`} className={styles.infoLink}>
              {course.teacherPhone}
            </a>
          </div>
        </div>
      </div>
      
      <div className={styles.infoSection}>
        <h3 className={styles.sectionTitle}>{t('display.courseDescription')}</h3>
        <div className={styles.markdownContent}>
          <ReactMarkdown>{course.description}</ReactMarkdown>
        </div>
      </div>

      <div className={styles.infoSection}>
        <h3 className={styles.sectionTitle}>{t('display.courseFiles')}</h3>
        {courseFiles.length > 0 ? (
          <div className={styles.filesList}>
            {courseFiles.map((file) => (
              <FileBlock key={file.id} block={file} disabled onOpen={handleFileOpen} onDownload={handleFileDownload} />
            ))}
          </div>
        ) : (
          <span className={styles.noFiles}>
            {t('display.noFiles')}
          </span>
        )}
      </div>
    </div>
  );
};