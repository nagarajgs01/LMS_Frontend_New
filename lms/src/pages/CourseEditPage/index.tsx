import styles from "./styles.module.scss";
import {useRef, useEffect} from "react";
import AssignmentsList from "./components/AssignmentsList";
import CourseContentModal from "@/sections/course/add-content/course-contentModal";
import Schedule from "@/sections/course/add-content/schedule/schedule2";
import LanguageSwitcher from "@/components/LanguageSwitcher";
import {useCourseEdit} from "@/pages/CourseEditPage/hooks/useCourseEdit";
import {useNavigate, useParams} from "react-router-dom";
import {useTranslation} from "react-i18next";
import {renderBlock, renderUnitContent} from "@/pages/CourseEditPage/utils/courseRenderUtils";

const CourseEditPage = () => {
  const navigate = useNavigate();
  const {t} = useTranslation("course");
  const {
    isEdit,
    activeIndex,
    setActiveIndex,
    isModalOpen,
    setIsModalOpen,
    isCourseContent,
    setIsCourseContent,
    isLoading,
    courseInfo,
    courseDetails,
    setCourseDetails,
    scheduleEvents,
    assignmentFiles,
    criteriaFilter,
    setCriteriaFilter,
    searchTerm,
    setSearchTerm,
    showAllAssignments,
    setShowAllAssignments,
    displayedAssignments,
    criteriaOptions,
    content,
    block,
    placeholderCourseName,
    handleAddEvent,
    handleEditEvent,
    handleDeleteEvent,
    handlePublish,
    handleEdit,
    handleSaveModal,
    handleDeleteUnit,
    updateCourseDetail,
    updateCourseInfo,
    isPlaceholderVisible,
    handleClickCourseTitle
  } = useCourseEdit();
  
  const {courseId} = useParams<{ courseId: string }>();
  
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
  
  const INITIAL_ASSIGNMENT_COUNT = 4;
  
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
    
    updateCourseInfo("units", visibleCount + 1);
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
        <div className={styles.courseUnitsCategory}>
          <div className={styles.courseNameContainer}>
            <textarea
              ref={courseNameRef}
              value={courseInfo.name}
              onChange={(e) => updateCourseInfo("name", e.target.value)}
              onClick={handleClickCourseTitle}
              placeholder={placeholderCourseName}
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
            {courseDetails
              .filter(detail => detail.status !== "D")
              .map((detail, index) => (
                <div
                  key={index}
                  className={`${styles.courseUnitsItem} ${activeIndex === index ? styles.active : ""}`}
                  onClick={() => {
                    setActiveIndex(index);
                    setIsCourseContent(false);
                  }}
                >
                  <div className={styles.courseUnitsItemHeader}>
                    <input
                      type="text"
                      value={detail.name}
                      onChange={(e) => updateCourseDetail(index, "name", e.target.value)}
                      className={`${styles.unitInput} ${detail.name === "" ? styles.placeholderText : ""}`}
                      placeholder={t("addContent.unitPlaceholder")}
                    />
                    <div
                      className={styles.unitContent}
                      dangerouslySetInnerHTML={{__html: renderUnitContent(detail.contents[0])}}
                    />
                  </div>
                  
                  {courseDetails.length > 1 && (
                    <button
                      className={styles.deleteUnitButton}
                      onClick={(e) => handleDeleteUnit(e, index)}
                    >
                      <img src="/icons/trash.png" alt="delete-unit"/>
                    </button>
                  )}
                  
                  {index === courseDetails.filter(d => d.status !== "D").length - 1 && (
                    <button
                      className={styles.addUnitButton}
                      onClick={handleAddUnit}
                    >
                      <span>+</span>
                    </button>
                  )}
                </div>
              ))}
          </div>
        </div>
        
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
                if (!isCourseContent) {
                  updateCourseDetail(activeIndex, "name", e.target.value);
                } else {
                  updateCourseInfo("name", e.target.value);
                }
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
          
          <div className={styles.filterSection}>
            <div className={styles.filterRow}>
              <div className={styles.filterGroup}>
                <span className={styles.filterLabel}>
                  {t("addContent.filterLabel")}
                </span>
                <select
                  value={criteriaFilter}
                  onChange={(e) => setCriteriaFilter(e.target.value)}
                  className={styles.filterSelect}
                >
                  <option value="ALL">
                    {t("addContent.filterAllOption")}
                  </option>
                  {criteriaOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className={styles.searchContainer}>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t("addContent.assignmentSearchPlaceholder")}
                  className={styles.searchInput}
                />
              </div>
            </div>
          </div>
          
          <AssignmentsList
            value={displayedAssignments}
            onChange={(updatedAssignments) => {
              setCourseDetails(prev => {
                const updated = [...prev];
                const week = updated[activeIndex];
                if (!week) return prev;
                
                const existing = week.assignments || [];
                const updatesById = new Map(
                  (updatedAssignments || []).map(a => [a.id, a])
                );
                
                const mergedExisting = existing.map(a =>
                  updatesById.has(a.id) ? {...a, ...updatesById.get(a.id)} : a
                );
                
                const newOnes = (updatedAssignments || []).filter(
                  a => !existing.some(e => e.id === a.id)
                );
                
                week.assignments = [...mergedExisting, ...newOnes];
                updated[activeIndex] = {...week};
                return updated;
              });
            }}
            onDelete={(assignmentId) => {
              if (!isCourseContent) {
                setCourseDetails(prev => {
                  const updated = [...prev];
                  const week = updated[activeIndex];
                  if (!week) return prev;
                  
                  week.assignments = (week.assignments || []).map(a => {
                    if (a.id !== assignmentId) return a;
                    
                    if (a.status === "L" || a.status === "E") {
                      return {...a, status: "D"};
                    }
                    
                    return {...a, status: "REMOVED_LOCAL"};
                  });
                  
                  week.assignments = week.assignments.filter(
                    a => a.status !== "REMOVED_LOCAL"
                  );
                  
                  updated[activeIndex] = {...week};
                  return updated;
                });
              }
            }}
            isCourseContent={isCourseContent}
            isViewMode={false}
            courseId={courseId}
            assignmentFiles={assignmentFiles}
          />
          
          {displayedAssignments.length > INITIAL_ASSIGNMENT_COUNT && (
            <div className={styles.showMoreContainer}>
              <button
                className={styles.showMoreButton}
                onClick={() => setShowAllAssignments(prev => !prev)}
              >
                {showAllAssignments
                  ? t("addContent.showLessAssignments")
                  : t("addContent.showMoreAssignments", {
                    moreCount: displayedAssignments.length - INITIAL_ASSIGNMENT_COUNT,
                  })}
              </button>
            </div>
          )}
          
          {isCourseContent && (
            <Schedule
              events={scheduleEvents}
              onAdd={handleAddEvent}
              onEdit={handleEditEvent}
              onDelete={handleDeleteEvent}
            />
          )}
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