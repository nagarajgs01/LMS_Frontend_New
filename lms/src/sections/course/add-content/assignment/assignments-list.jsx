import React, { useState, useEffect } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';
import { getBadgeColor } from './assignment_CRUD_utils';
import { ASSIGNMENT_TYPES } from './assignment_CRUD_utils';
import { getAssignmentContents, normalizeAssignmentItems } from "./assignment_CRUD_utils";


const AssignmentsList = ({ ref, value = [], onChange, onDelete, isCourseContent, assignmentFiles }) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);
    const [initialDetails, setInitialDetails] = useState({ title: '', dueTime: '', type: ASSIGNMENT_TYPES[0], contents: [] });


    console.log("RAJ ASSIGNMENT :", assignmentFiles);
    
    useEffect(() => {
        setAssignments(value);
    }, [value]);

    useEffect(() => {
        setInitialDetails(activeIndex !== null
            ? assignments[activeIndex]
            : { title: '', dueTime: '', type: ASSIGNMENT_TYPES[0], contents: [] });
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
        setInitialDetails({ title: '', dueTime: '', type: ASSIGNMENT_TYPES[0], contents: [], status: "N", isGroup: false });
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
            onDelete && onDelete(assignments[index].id);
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
                    setInitialDetails({ title: '', dueTime: '', type: ASSIGNMENT_TYPES[0], contents: [], status: "N" });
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
                        onClick={async () => {
                            console.log("👉 Opening assignment:", a);
                        
                            try {
                                const token = JSON.parse(localStorage.getItem("user"))?.accessToken;
                        
                                const raw = await getAssignmentContents(a.id, token);
                                console.log("📥 RAW API ASSIGNMENT CONTENTS:", raw);
                        
                                const formattedContents = normalizeAssignmentItems(raw, assignmentFiles);
                                console.log("📦 FORMATTED BLOCKS:", formattedContents);
                        
                                setInitialDetails({
                                    ...a,
                                    contents: formattedContents
                                });
                        
                            } catch (error) {
                                console.error("❌ Failed loading assignment contents:", error);
                            }
                        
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