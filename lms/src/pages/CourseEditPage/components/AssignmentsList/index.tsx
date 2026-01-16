import React, {useState} from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import AssignmentEditModal, {AssignmentDetails} from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {
  getAssignmentContents
} from '@/sections/course/add-content/assignment/assignment_CRUD_utils.jsx';
import {Assignment} from "@/pages/CourseEditPage/types";
import {useCourseUnitsStore} from "@/pages/CourseEditPage/store/useCourseUnitsStore";
import {v4} from "uuid";

const AssignmentsList: React.FC = () => {
  const {t} = useTranslation("course");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState<Assignment | null>(null);
  
  const {
    courseUnits,
    activeUnitIndex,
    updateAssignment,
    addAssignment,
    removeAssignment
  } = useCourseUnitsStore();
  
  const currentUnit = activeUnitIndex !== null ? courseUnits[activeUnitIndex] : null;
  const assignments = currentUnit?.assignments || [];
  
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => {
    setIsModalOpen(false);
    setEditingAssignment(null);
  };
  
  const handleModalSave = (assignmentDetails: AssignmentDetails) => {
    if (!assignmentDetails || activeUnitIndex === null) return;
    
    const assignment: Assignment = {
      id: assignmentDetails.id,
      title: assignmentDetails.title,
      type: assignmentDetails.type,
      dueTime: assignmentDetails.dueTime,
      unitId: courseUnits[activeUnitIndex].id,
      contents: assignmentDetails.contents || []
    };
    
    if (editingAssignment) {
      const assignmentIndex = assignments.findIndex(a => a.id === editingAssignment.id);
      if (assignmentIndex !== -1) {
        updateAssignment(activeUnitIndex, assignmentIndex, assignment);
      }
    } else {
      addAssignment(activeUnitIndex, assignment);
    }
    
    closeModal();
  };
  
  const handleAddNewAssignment = () => {
    setEditingAssignment(null);
    setTimeout(openModal, 0);
  };
  
  const handleDeleteAssignment = (e: React.MouseEvent, assignmentId: string) => {
    e.stopPropagation();
    if (activeUnitIndex === null) return;
    
    const assignmentIndex = assignments.findIndex(a => a.id === assignmentId);
    if (assignmentIndex !== -1) {
      removeAssignment(activeUnitIndex, assignmentIndex);
    }
  };
  
  const handleAssignmentClick = async (assignment: Assignment) => {
    try {
      const token = JSON.parse(localStorage.getItem("user") || "{}")?.accessToken;
      const contents = await getAssignmentContents(assignment.id, token);
      
      setEditingAssignment({
        ...assignment,
        contents: contents || []
      });
      openModal();
    } catch (error) {
      console.error("Failed to load assignment contents:", error);
      setEditingAssignment(assignment);
      openModal();
    }
  };
  
  if (activeUnitIndex === null || !currentUnit) {
    return null;
  }
  
  const getBadgeColor = (type: string) => {
    const colorMap: Record<string, string> = {
      homework: styles.homeworkBadge,
      quiz: styles.quizBadge,
      project: styles.projectBadge,
      exam: styles.examBadge,
      lab: styles.labBadge
    };
    return colorMap[type.toLowerCase()] || styles.defaultBadge;
  };
  
  return (
    <div className={`${styles.card} ${assignments.length === 0 ? styles.hoverBg : ''}`}>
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
          onClick={handleAddNewAssignment}
        >
          <div className={styles.placeholderInner}>
            <div className={styles.plusCircle}>+</div>
            <span>{t("assignmentsList.addingNewContent")}</span>
          </div>
        </div>
      )}
      
      {assignments.length > 0 && (
        <div className={styles.assignmentsList}>
          {assignments.map((assignment) => (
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
                  {assignment.title}
                </span>
              </div>
              
              <button
                className={styles.deleteButton}
                onClick={(e) => handleDeleteAssignment(e, assignment.id)}
                title={t("assignmentsList.deleteAssignment")}
              >
                <img src="/icons/trash.png" alt="delete-assignment"/>
              </button>
            </div>
          ))}
        </div>
      )}
      
      <AssignmentEditModal
        key={editingAssignment?.id || 'new-assignment'}
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleModalSave}
        initialDetails={editingAssignment ? {
          id: editingAssignment.id,
          title: editingAssignment.title,
          dueTime: editingAssignment.dueTime,
          type: editingAssignment.type,
          contents: editingAssignment.contents || [],
          isGroup: false,
          status: "N"
        } : {
          id: v4(),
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
};

export default AssignmentsList;