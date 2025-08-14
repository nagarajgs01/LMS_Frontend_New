import React, { useState, useEffect } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';
import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
const AssignmentsList = ({ ref, value = [], onChange, isViewMode, isCourseContent }) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);
    const [initialDetails, setInitialDetails] = useState({ title: '', dueTime: '', type: 'assignment', contents: [] });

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

    const closeModal = () => {
        setIsModalOpen(false);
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
                    <button className="text-gray-400 hover:text-gray-600">
                    {/* <img src="/icons/course/more.png" alt="more" /> */}
                    </button>
                </div>
                ))}
            </div>
            <AssignmentModal key={Date.now()} isOpen={isModalOpen} onClose={closeModal} onSave={handleModalSave} initialDetails={initialDetails} isCourseInfo={isCourseContent} isViewMode={isViewMode} />
        </div>
    );
};

export default AssignmentsList;