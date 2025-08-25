import React, { useState, useEffect } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';
import AssignmentModalStudent from './assignmentModuleStudent';
import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import { useAuth } from "../../../../contexts/AuthContext";
const AssignmentsList = ({ ref, value = [], onChange, isViewMode, isCourseContent, courseId }) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalStudentOpen, setIsModalStudentOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);
    const [initialDetails, setInitialDetails] = useState({ title: '', dueTime: '', type: 'assignment', contents: [] });
    const { user } = useAuth();
    useEffect(() => {
        setAssignments(value);
    }, [value]);

    useEffect(() => {
        setInitialDetails(activeIndex !== null
            ? assignments[activeIndex]
            : { title: '', dueTime: '', type: 'assignment', contents: [] });
    }, [activeIndex]);


    const update = (next) => {
        setAssignments(next);
        onChange && onChange(next);
    };

    const openModal = () => {
        setIsModalOpen(true);
    };

    const openStudentModal = () => {
        setIsModalStudentOpen(true);
    };


    const closeModal = () => {
        setIsModalOpen(false);
    };

    const closeStudentModal = () => {
        setIsModalStudentOpen(false);
    };

    const handleModalSave = (assignment) => {
        // console.log(assignment); 
        if (!assignment) return;
        if (activeIndex === null) {
          // add new assignment
          update([...assignments, { ...assignment, id: Date.now() }]);
        } else {
          // edit existing assignment
          const updatedAssignments = [...assignments];
          updatedAssignments[activeIndex] = {
            ...updatedAssignments[activeIndex],
            ...assignment
          };
          update(updatedAssignments);
        }
        // reset index after saving
        setActiveIndex(null);
    };

    const handleModalStudentSave = (assignment) => {
        console.log("assignment", assignment);
        // if assignment submission id is null, add new assignment submission
        // else delete the existing assignment submission and add new one
    };

    const handleAddNewAssignment = () => {
        setActiveIndex(null);
        setInitialDetails({ title: '', dueTime: '', type: 'assignment', contents: [] });
        setTimeout(() => {
            openModal();
        }, 0);
    };

    return (
        <div className={`${styles.card} ${assignments.length === 0 ? 'hover:bg-gray-50' : ''}`} ref={ref}>
            <div className={styles.sectionHeaderRow}>
            <h3>{isCourseContent ? "All Assignments" : "Weekly Assignments"}</h3>
            </div>
            <div className="flex flex-col gap-2">
                {assignments.map((a, index) => (
                <div
                    key={a.id}
                    className="flex items-center justify-between  px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                        setActiveIndex(index);
                        setInitialDetails(a);
                        openModal();
                    }}
                >
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 w-[110px]">
                            <span className={`flex items-center  px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(a.type)}`}>
                                {a.type}
                            </span>
                        </div>
                        <span className="text-sm text-gray-800">
                            {a.weekLabel ? `(${a.weekLabel}) ` : ''}{a.title}
                        </span>
                    </div>
                    {user.level === "STUDENT" && (
                        <button
                            className="ml-4 px-3 py-1 w-[90px] cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
                            onClick={(e) => {
                                e.stopPropagation();
                                setActiveIndex(index);
                                setInitialDetails(a);
                                openStudentModal();
                            }}
                    >
                            Submit
                        </button>
                    )}
                </div>
                ))}
            </div>
            <AssignmentModal key={Date.now() + '1'} isOpen={isModalOpen} onClose={closeModal} onSave={handleModalSave} initialDetails={initialDetails} isCourseInfo={isCourseContent} isViewMode={isViewMode} />
            <AssignmentModalStudent key={Date.now() + '2'} isOpen={isModalStudentOpen} onClose={closeStudentModal} onSave={handleModalStudentSave} initialDetails={initialDetails} isCourseInfo={isCourseContent} isViewMode={isViewMode} courseId={courseId} />
        </div>
    );
};

export default AssignmentsList;