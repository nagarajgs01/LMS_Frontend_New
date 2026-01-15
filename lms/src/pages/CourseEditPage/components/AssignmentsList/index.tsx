import React, {useState, useEffect} from 'react';
import {useTranslation} from "react-i18next";
import styles from './styles.module.scss';
import AssignmentEditModal from "@/pages/CourseEditPage/components/AssignmentEditModal";
import {
  getBadgeColor,
  ASSIGNMENT_TYPES,
  getAssignmentContents,
  normalizeAssignmentItems
} from '@/sections/course/add-content/assignment/assignment_CRUD_utils.jsx';

interface Assignment {
  id?: string | number;
  title: string;
  dueTime: string;
  type: string;
  contents: any[];
  status?: string;
  weekLabel?: string;
  isGroup?: boolean;
}

interface AssignmentsListProps {
  value?: Assignment[];
  onChange?: (assignments: Assignment[]) => void;
  onDelete?: (id: string | number) => void;
  isCourseContent?: boolean;
  assignmentFiles?: any;
}

const AssignmentsList: React.FC<AssignmentsListProps> = (({
                                                            value = [],
                                                            onChange,
                                                            onDelete,
                                                            isCourseContent = false,
                                                            assignmentFiles
                                                          }) => {
  const {t} = useTranslation("course");
  const [assignments, setAssignments] = useState<Assignment[]>(value.length ? value : []);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [initialDetails, setInitialDetails] = useState<Assignment>({
    title: '',
    dueTime: '',
    type: ASSIGNMENT_TYPES[0],
    contents: []
  });
  
  useEffect(() => {
    setAssignments(value);
  }, [value]);
  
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
    setAssignments(next);
    onChange?.(next);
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
      onDelete?.(assignments[index].id!);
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

AssignmentsList.displayName = 'AssignmentsList';

export default AssignmentsList;