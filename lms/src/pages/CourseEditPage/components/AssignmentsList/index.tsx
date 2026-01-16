import React, {useState} from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import AssignmentEditModal, {AssignmentDetails} from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {
  getAssignmentContents,
  getBadgeColor
} from '@/sections/course/add-content/assignment/assignment_CRUD_utils.jsx';
import {Assignment} from "@/pages/CourseEditPage/types";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";

const AssignmentsList: React.FC = (() => {
  const {t} = useTranslation("course");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const {courseUnits, activeUnitIndex} = useCourseUnitsStore();
  const assignments = courseUnits[activeUnitIndex].assignments;
  
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  
  const handleModalSave = (assignment: AssignmentDetails) => {
    if (!assignment) return;
  };
  
  const handleAddNewAssignment = () => {
    setTimeout(openModal, 0);
  };
  
  const handleDeleteAssignment = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
  };
  
  const handleAssignmentClick = async (assignment: Assignment) => {
    const token = JSON.parse(localStorage.getItem("user") || "{}")?.accessToken;
    const raw = await getAssignmentContents(assignment.id!, token);
    openModal();
  };
  
  return (
    <div
      className={`${styles.card} ${assignments.length === 0 ? styles.hoverBg : ''}`}
    >
      <div className={styles.sectionHeaderRow}>
        <h3>
          {t("assignmentsList.weeklyAssignments")}
        </h3>
        <button
          type="button"
          className={styles.lightActionBtn}
          onClick={handleAddNewAssignment}
          title={t("assignmentsList.addAssignmentTitle")}
        >
          {t("assignmentsList.addNew")}
        </button>
      </div>
      
      {assignments.length === 0 && (
        <div
          className={styles.dashedPlaceholder}
          onClick={() => {
            openModal();
          }}
        >
          <div className={styles.placeholderInner}>
            <div className={styles.plusCircle}>+</div>
            <span>{t("assignmentsList.addingNewContent")}</span>
          </div>
        </div>
      )}
      
      <div className={styles.assignmentsList}>
        {assignments.map((assignment, index) => (
          <div
            key={assignment.id}
            className={styles.assignmentItem}
            onClick={() => handleAssignmentClick(assignment)}
          >
            <div className={styles.assignmentInfo}>
              <div className={styles.assignmentType}>
                <span className={`${styles.typeBadge} ${getBadgeColor(assignment.type)}`}>
                  {assignment.type}
                </span>
              </div>
              <span className={styles.assignmentTitle}>
                {assignment.weekLabel ? `(${assignment.weekLabel}) ` : ''}{assignment.title}
              </span>
            </div>
            
            <button
              className={styles.deleteButton}
              onClick={(e) => handleDeleteAssignment(e, index)}
            >
              <img src="/icons/trash.png" alt="delete-unit"/>
            </button>
          </div>
        ))}
      </div>
      
      <AssignmentEditModal
        key={Date.now()}
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleModalSave}
        initialDetails={{
          title: "",
          dueTime: "",
          type: "",
          contents: [],
          isGroup: false,
          status: "N"
        }}
      />
    </div>
  );
});

export default AssignmentsList;