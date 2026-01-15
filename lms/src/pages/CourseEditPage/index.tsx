import styles from "./styles.module.scss";
import {useRef, useEffect, useState} from "react";
import AssignmentsList from "./components/AssignmentsList";
import CourseContentModal from "@/sections/course/add-content/course-contentModal";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {useCourseEdit} from "@/pages/CourseEditPage/hooks/useCourseEdit";
import {useNavigate} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {renderBlock, renderUnitContent} from "@/pages/CourseEditPage/utils/courseRenderUtils";
import {useLoadingState} from "@/pages/CourseEditPage/hooks/useLoadingState";
import CourseUnitManager from "@/pages/CourseEditPage/components/CourseUnitManager";

const CourseEditPage = () => {
  const navigate = useNavigate();
  const {t} = useTranslation("course");
  const {isLoading} = useLoadingState();
  const {
    isEdit,
    activeIndex,
    setActiveIndex,
    isCourseContent,
    setIsCourseContent,
    courseInfo,
    courseDetails,
    setCourseDetails,
    content,
    block,
    placeholderCourseName,
    handlePublish,
    handleEdit,
    handleSaveModal,
    handleDeleteUnit,
    updateCourseDetail,
    isPlaceholderVisible,
    handleClickCourseTitle
  } = useCourseEdit();
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const courseNameRef = useRef<HTMLTextAreaElement>(null);
  const courseUnitsRef = useRef<HTMLDivElement>(null);
  const courseContentRef = useRef<HTMLDivElement>(null);
  const courseContentModalRef = useRef(null);
  
  useEffect(() => {
    if (courseNameRef.current) {
      courseNameRef.current.style.height = "auto";
      courseNameRef.current.style.height = `${courseNameRef.current.scrollHeight}px`;
    }
  }, [courseInfo.name]);
  
  const handleAddUnit = () => {
    const visibleCount = courseDetails.filter(d => d.status !== "D").length;
    
    setCourseDetails([
      ...courseDetails,
      {
        name: `WEEK ${visibleCount + 1}`,
        description: "",
        title: "",
        contents: [],
        assignments: [],
        status: "N",
      },
    ]);
  };
  
  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <button
          className={styles.backButton}
          onClick={() => navigate(-1)}
        >
          <img src="/icons/course/arrow-left-v2.png" alt="arrow-left"/>
        </button>
        
        <div className={styles.titleContainer}>
          <span
            className={`${styles.courseTitle} ${!courseInfo.name ? styles.placeholderTitle : ""}`}
            onClick={handleClickCourseTitle}
          >
            {courseInfo.name || placeholderCourseName}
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
            onClick={() => isEdit ? handleEdit() : handlePublish()}
          >
            <span className={styles.publishButtonText}>
              {isEdit ? t("addContent.saveButton") : t("addContent.publishButton")}
            </span>
          </button>
        </div>
      </div>
      
      <div className={styles.horizontalDivider}></div>
      
      <div className={styles.courseUnitsContent}>
        <CourseUnitManager />
        
        <div className={styles.rightColumn}>
          <div
            className={styles.courseContentCard}
            onClick={() => setIsModalOpen(true)}
            ref={courseContentRef}
          >
            <h3 className={styles.courseContentTitle}>
              {!isCourseContent ? t("addContent.weeklySummaryTitle") : t("addContent.courseSummaryTitle")}
            </h3>
            
            <input
              type="text"
              value={!isCourseContent ? courseDetails[activeIndex]?.name : courseInfo.name}
              onChange={(e) => {
                updateCourseDetail(activeIndex, "name", e.target.value);
              }}
              placeholder={
                !isCourseContent
                  ? t("addContent.untitledPagePlaceholder")
                  : placeholderCourseName
              }
              className={styles.untitledPageInput}
            />
            
            <div className={styles.descriptionWrapper}>
              {isPlaceholderVisible(content) && (
                <>
                  <img
                    className={styles.aiIcon}
                    src="/icons/course/ai-start.png"
                    alt="ai-start"
                  />
                  <div className={styles.placeholderText}>
                    {t("blockEditor.placeholder")}
                  </div>
                </>
              )}
              <div
                className={styles.blockContent}
                dangerouslySetInnerHTML={{__html: renderBlock(block)}}
              />
            </div>
          </div>
          
          <AssignmentsList isCourseContent={isCourseContent}/>
        </div>
      </div>
      
      <CourseContentModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        initialDetails={
          !isCourseContent
            ? courseDetails[activeIndex]
            : courseInfo
        }
        onSave={handleSaveModal}
        isCourseInfo={isCourseContent}
        ref={courseContentModalRef}
      />
      
      {isLoading && (
        <div className={styles.loadingOverlay}>
          <div className={styles.loadingSpinner}/>
        </div>
      )}
    </div>
  );
};

export default CourseEditPage;