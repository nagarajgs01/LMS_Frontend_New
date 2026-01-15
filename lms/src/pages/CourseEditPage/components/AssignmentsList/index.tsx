import React, {useEffect, useState} from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import AssignmentEditModal from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {
  ASSIGNMENT_TYPES,
  getAssignmentContents,
  getBadgeColor,
  normalizeAssignmentItems
} from '@/sections/course/add-content/assignment/assignment_CRUD_utils.jsx';
import {useCourseEdit} from "@/pages/CourseEditPage/hooks/useCourseEdit";
import {Assignment} from "@/pages/CourseEditPage/types";

interface AssignmentsListProps {
  isCourseContent?: boolean;
}

const AssignmentsList: React.FC<AssignmentsListProps> = (({
                                                            isCourseContent = false,
                                                          }) => {
  const {assignments, setCourseDetails, assignmentFiles} = useCourseEdit();
  const {t} = useTranslation("course");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [initialDetails, setInitialDetails] = useState<Assignment>({
    title: '',
    dueTime: '',
    type: ASSIGNMENT_TYPES[0],
    contents: []
  });
  
  useEffect(() => {
    if (activeIndex !== null && assignments[activeIndex]) {
      setInitialDetails(assignments[activeIndex]);
    } else {
      setInitialDetails({
        title: '',
        dueTime: '',
        type: ASSIGNMENT_TYPES[0],
        contents: []
      });
    }
  }, [activeIndex, assignments]);
  
  const updateAssignments = (next: Assignment[]) => {
    // setAssignments(next);
    setCourseDetails(prev => {
      const updated = [...prev];
      const week = updated[activeIndex];
      if (!week) return prev;
      
      const existing = week.assignments || [];
      const updatesById = new Map(
        (next || []).map(a => [a.id, a])
      );
      
      const mergedExisting = existing.map(a =>
        updatesById.has(a.id) ? {...a, ...updatesById.get(a.id)} : a
      );
      
      const newOnes = (next || []).filter(
        a => !existing.some(e => e.id === a.id)
      );
      
      week.assignments = [...mergedExisting, ...newOnes];
      updated[activeIndex] = {...week};
      return updated;
    });
  };
  
  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);
  
  const handleModalSave = (assignment: Assignment) => {
    if (!assignment) return;
    
    if (activeIndex === null) {
      updateAssignments([
        ...assignments,
        {
          ...assignment,
          id: assignment.id || Date.now(),
          status: assignment.status || "N",
        },
      ]);
    } else {
      const updatedAssignments = [...assignments];
      updatedAssignments[activeIndex] = {
        ...updatedAssignments[activeIndex],
        ...assignment,
      };
      updateAssignments(updatedAssignments);
    }
    
    setActiveIndex(null);
  };
  
  const handleAddNewAssignment = () => {
    setActiveIndex(null);
    setInitialDetails({
      title: '',
      dueTime: '',
      type: ASSIGNMENT_TYPES[0],
      contents: [],
      status: "N",
      isGroup: false
    });
    setTimeout(openModal, 0);
  };
  
  const handleDeleteAssignment = (e: React.MouseEvent, index: number) => {
    e.stopPropagation();
    const confirmDelete = window.confirm(t("assignmentsList.confirmDelete"));
    
    if (confirmDelete) {
      const updatedAssignments = assignments.filter((_, i) => i !== index);
      updateAssignments(updatedAssignments);
      if (!isCourseContent) {
        setCourseDetails(prev => {
          const updated = [...prev];
          const week = updated[activeIndex];
          if (!week) return prev;
          
          week.assignments = (week.assignments || []).map(a => {
            if (a.id !== assignments[index].id!) return a;
            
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
    }
  };
  
  const handleAssignmentClick = async (assignment: Assignment) => {
    try {
      const token = JSON.parse(localStorage.getItem("user") || "{}")?.accessToken;
      const raw = await getAssignmentContents(assignment.id!, token);
      const formattedContents = normalizeAssignmentItems(raw, assignmentFiles);
      
      setInitialDetails({
        ...assignment,
        contents: formattedContents
      });
      openModal();
    } catch (error) {
      console.error("Failed loading assignment contents:", error);
      setInitialDetails(assignment);
      openModal();
    }
  };
  
  return (
    <div
      className={`${styles.card} ${assignments.length === 0 ? styles.hoverBg : ''}`}
    >
      <div className={styles.sectionHeaderRow}>
        <h3>
          {isCourseContent
            ? t("assignmentsList.allAssignments")
            : t("assignmentsList.weeklyAssignments")
          }
        </h3>
        {!isCourseContent && (
          <button
            type="button"
            className={styles.lightActionBtn}
            onClick={handleAddNewAssignment}
            title={t("assignmentsList.addAssignmentTitle")}
          >
            {t("assignmentsList.addNew")}
          </button>
        )}
      </div>
      
      {assignments.length === 0 && !isCourseContent && (
        <div
          className={styles.dashedPlaceholder}
          onClick={() => {
            setInitialDetails({
              title: '',
              dueTime: '',
              type: ASSIGNMENT_TYPES[0],
              contents: [],
              status: "N"
            });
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
            
            {!isCourseContent && (
              <button
                className={styles.deleteButton}
                onClick={(e) => handleDeleteAssignment(e, index)}
              >
                <img src="/icons/trash.png" alt="delete-unit"/>
              </button>
            )}
          </div>
        ))}
      </div>
      
      <AssignmentEditModal
        key={Date.now()}
        isOpen={isModalOpen}
        onClose={closeModal}
        onSave={handleModalSave}
        initialDetails={initialDetails}
        isCourseInfo={isCourseContent}
      />
    </div>
  );
});

export default AssignmentsList;