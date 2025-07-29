import React, { useState, useEffect } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';


const AssignmentsList = ({ ref, value = [], onChange, isCourseContent }) => {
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

      const getBadgeColor = (type) => {
        switch (type.toLowerCase()) {
          case 'homework':
            return 'bg-sky-400';
          case 'lab manual':
            return 'bg-indigo-500';
          case 'team project':
            return 'bg-green-500';
          case 'others':
            return 'bg-gray-400';
          default:
            return 'bg-gray-300';
        }
    };

    const handleAddNewAssignment = () => {
        setActiveIndex(null);
        setInitialDetails({ title: '', dueTime: '', type: 'Homework', contents: [] });
        setTimeout(() => {
            openModal();
        }, 0);
    };

    const handleDeleteAssignment = (e, index) => {
        e.stopPropagation();
        const confirm = window.confirm("Are you sure you want to delete this assignment?");
        if (confirm) {
            const updatedAssignments = assignments.filter((_, i) => i !== index);
            update(updatedAssignments);
        }
 
    };

    return (
        <div className={`${styles.card} ${assignments.length === 0 ? 'hover:bg-gray-50' : ''}`} ref={ref}>
            <div className={styles.sectionHeaderRow}>
                <h3>{isCourseContent ? "All Assignments" : "Weekly Assignments"}</h3>
                {!isCourseContent && (
                    <button
                        type="button"
                        className={styles.lightActionBtn}
                        onClick={() => {
                            handleAddNewAssignment();
                        }}
                        title='Add assignment'
                    >
                        Add new
                    </button>
                )}
            </div>
            {assignments.length === 0 && !isCourseContent && (
                <div className={styles.dashedPlaceholder} onClick={() => {
                        setInitialDetails({ title: '', dueTime: '', type: 'assignment', contents: [] });
                        openModal();
                    }}>
                    <div className={styles.placeholderInner}>
                        <div className={styles.plusCircle}>+</div>
                        <span>{'Adding New Content'}</span>
                    </div>
                </div>
            )}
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
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(a.type)}`}>
                        {a.type}
                    </span>
                    <span className="text-sm text-gray-800">
                        {a.weekLabel ? `(${a.weekLabel}) ` : ''}{a.title}
                    </span>
                    </div>
                    {!isCourseContent && (
                    <button
                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-400 cursor-pointer transition-colors duration-200 bg-[rgba(226,232,240,1)]"
                        onClick={(e) => {
                            handleDeleteAssignment(e, index);
                        }}
                        >
                        <img src="/icons/trash.png" alt="delete-unit" />
                    </button>
                    )}
                    {/* <button className="text-gray-400 hover:text-gray-600">
                    <img src="/icons/course/more.png" alt="more" />
                    </button> */}
                </div>
                ))}
            </div>
            <AssignmentModal key={Date.now()} isOpen={isModalOpen} onClose={closeModal} onSave={handleModalSave} initialDetails={initialDetails} isCourseInfo={isCourseContent} />
        </div>
    );
};

export default AssignmentsList;