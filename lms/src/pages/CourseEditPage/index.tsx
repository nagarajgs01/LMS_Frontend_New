import styles from "./styles.module.scss";
import AssignmentsList from "./components/AssignmentsList";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {useCourseEdit} from "@/pages/CourseEditPage/hooks/useCourseEdit";
import {useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";
import CourseUnitManager from "@/pages/CourseEditPage/components/CourseUnitManager";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";
import RichTextEditor from "@/components/RichTextEditor";
import React, {Suspense} from "react";

const CourseEditPage: React.FC = () => {
  const navigate = useNavigate();
  const {t} = useTranslation("course");
  const {
    isEdit,
    courseInfo,
    handleCreate,
    handleUpdate,
  } = useCourseEdit();
  const {activeUnitIndex} = useCourseUnitsStore();
  
  return (
    <Suspense fallback={
      <div className={styles.loadingOverlay}>
        <div className={styles.loadingSpinner}/>
      </div>
    }>
      <div className={styles.container}>
        <div className={styles.header}>
          <button
            className={styles.backButton}
            onClick={() => navigate(-1)}
          >
            <img src="/icons/course/arrow-left-v2.png" alt="arrow-left"/>
          </button>
          
          <div className={styles.titleContainer}>
          <span className={`${styles.courseTitle} ${!courseInfo.name ? styles.placeholderTitle : ""}`}>
            {courseInfo.name}
          </span>
            <img
              className={styles.titleArrow}
              src="/icons/course/arrow-down-v2.png"
              alt="arrow-down"
            />
          </div>
          
          <div className={styles.headerActions}>
            <LanguageSwitcher/>
            <button
              className={styles.cancelButton}
              onClick={() => navigate(-1)}
            >
            <span className={styles.cancelButtonText}>
              {t("addContent.cancelButton")}
            </span>
            </button>
            <button
              className={styles.publishButton}
              onClick={() => isEdit ? handleUpdate() : handleCreate()}
            >
            <span className={styles.publishButtonText}>
              {isEdit ? t("addContent.saveButton") : t("addContent.publishButton")}
            </span>
            </button>
          </div>
        </div>
        
        <div className={styles.horizontalDivider} />
        
        <div className={styles.courseUnitsContent}>
          <CourseUnitManager/>
          <div className={styles.rightColumn}>
            {
              activeUnitIndex !== null ? <AssignmentsList/> :
                <>
                  <h3 className={styles.courseContentTitle}>
                    {t("addContent.courseSummaryTitle")}
                  </h3>
                  <RichTextEditor/>
                </>
            }
          </div>
        </div>
      </div>
    </Suspense>
  );
};

export default CourseEditPage;