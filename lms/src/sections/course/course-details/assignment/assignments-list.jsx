import React, { useState, useEffect, useMemo } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';
import AssignmentModalStudent from './assignmentModuleStudent';
import { getBadgeColor } from '../../add-content/assignment/assignment_CRUD_utils';
import { useAuth } from "../../../../contexts/AuthContext";
import { getAssignmentSubmission } from './assignment_submission_CRUD_utils';
import { useNavigate } from 'react-router-dom';

const isQuizItem = (a) =>
    a?.isQuiz === true ||
    a?.quizId != null ||
    a?.type === 'Quiz' ||
    a?.type === 'quiz' ||
    a?.criteria === 'Quiz';

const AssignmentsList = ({ ref, value = [], onChange, isViewMode, isCourseContent, courseId, onQuizClick }) => {

    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isModalStudentOpen, setIsModalStudentOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);
    const [initialDetails, setInitialDetails] = useState({ title: '', dueTime: '', type: 'assignment', contents: [] });
    const { user } = useAuth();

    const [submittedMap, setSubmittedMap] = useState({}); // { [assignmentId]: true|false }

    // Show More / Show Less state and logic
    const [showAll, setShowAll] = useState(false);
    const INITIAL_ITEMS_COUNT = 4; // Show 4 assignments initially

    const displayedAssignments = useMemo(() => {
        const reversed = [...assignments].reverse();
        return showAll ? reversed : reversed.slice(0, INITIAL_ITEMS_COUNT);
    }, [assignments, showAll]);


    const hasMoreItems = assignments.length > INITIAL_ITEMS_COUNT;

    const navigate = useNavigate();

    useEffect(() => {
        setAssignments(value);
    }, [value]);

    useEffect(() => {
        setInitialDetails(
            activeIndex !== null ? assignments[activeIndex] : { title: '', dueTime: '', type: 'assignment', contents: [] }
        );
    }, [activeIndex, assignments]);

    useEffect(() => {
        if (user?.level !== 'STUDENT') return;
        if (!assignments?.length) {
            setSubmittedMap({});
            return;
        }
        let cancelled = false;

        (async () => {
            try {
                const entries = await Promise.all(
                    assignments.map(async (a) => {
                        if (!a?.id) return [a?.id, false];
                        try {
                            const res = await getAssignmentSubmission(a.id, user.id, user.accessToken);
                            const has = Array.isArray(res) && res.length > 0;
                            return [a.id, has];
                        } catch {
                            return [a.id, false];
                        }
                    })
                );
                if (!cancelled) {
                    const map = Object.fromEntries(entries.filter(([id]) => id != null));
                    setSubmittedMap(map);
                }
            } catch {
                if (!cancelled) setSubmittedMap({});
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [assignments, user?.id, user?.accessToken, user?.level]);

    const update = (next) => {
        setAssignments(next);
        onChange && onChange(next);
    };


    const openModal = () => setIsModalOpen(true);
    const openStudentModal = () => setIsModalStudentOpen(true);
    const closeModal = () => setIsModalOpen(false);
    const closeStudentModal = () => setIsModalStudentOpen(false);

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
                ...assignment,
            };
            update(updatedAssignments);
        }
        setActiveIndex(null);
    };

    const handleModalStudentSave = () => {
        const aId = initialDetails?.id;
        if (!aId) return;
        setSubmittedMap((prev) => ({ ...prev, [aId]: true }));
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
                <h3>{isCourseContent ? 'All Assignments' : 'Weekly Assignments'}</h3>
            </div>

            <div className="flex flex-col gap-2">
                {displayedAssignments.map((a, index) => {
                    const originalIndex = assignments.findIndex(assignment => assignment.id === a.id);
                    const quizItem = isQuizItem(a);

                    // check if theres allowed attempts
                    const attemptsAllowed = a.attemptsAllowed ?? null;
                    const quizCompleted =
                        quizItem &&
                        attemptsAllowed != null &&
                        attemptsAllowed > 0;

                    return (
                        <div
                            key={a.id}
                            className="flex items-center justify-between  px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
                            onClick={() => {
                                if (quizItem) {
                                    if (typeof onQuizClick === 'function') {
                                        onQuizClick(a);
                                    } else {
                                        console.warn('Quiz clicked but onQuizClick not provided', a);
                                    }
                                    return;
                                }

                                setActiveIndex(originalIndex);
                                setInitialDetails(a);
                                openModal();
                            }}
                        >
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 w-[110px]">
                                    <span
                                        className={`flex items-center px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(
                                            a.type
                                        )}`}
                                    >
                                        {a.type}
                                    </span>
                                </div>
                                <span className="text-sm text-gray-800">
                                    {a.weekLabel ? `(${a.weekLabel}) ` : ''}
                                    {a.title}
                                </span>
                            </div>

                            {user.level === 'STUDENT' && (
                                <>
                                    {quizItem ? (
                                        <button
                                            className="ml-4 px-3 py-1 w-[90px] cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
                                            disabled={quizCompleted}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (quizCompleted) return;
                                                if (typeof onQuizClick === 'function') {
                                                    onQuizClick(a);
                                                }
                                            }}
                                        >
                                            {quizCompleted ? 'Completed' : 'Start'}
                                        </button>
                                    ) : (
                                        <button
                                            className="ml-4 px-3 py-1 w-[90px] cursor-pointer text-sm rounded bg-[rgba(86,111,232,1)] text-white hover:bg-blue-700 disabled:bg-gray-300"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                setActiveIndex(originalIndex);
                                                setInitialDetails(a);
                                                openStudentModal();
                                            }}
                                        >
                                            {submittedMap[a.id] ? 'Resubmit' : 'Submit'}
                                        </button>
                                    )}
                                </>
                            )}
                        </div>
                    );
                })}


                {/* Show More/Show Less Button */}
                {hasMoreItems && (
                    <div className="flex justify-center mt-4">
                        <button
                            className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200 border border-blue-200 hover:border-blue-300"
                            onClick={() => setShowAll(!showAll)}
                        >
                            {showAll ? `Show Less` : `Show More (${assignments.length - INITIAL_ITEMS_COUNT} more assignments)`}
                        </button>
                    </div>
                )}
            </div>

            <AssignmentModal
                key={Date.now() + '1'}
                isOpen={isModalOpen}
                onClose={closeModal}
                onSave={handleModalSave}
                initialDetails={initialDetails}
                isCourseInfo={isCourseContent}
                isViewMode={isViewMode}
                courseId={courseId}
                onOpenStudent={() => {
                    setIsModalStudentOpen(true);
                }}
            />

            <AssignmentModalStudent
                key={Date.now() + '2'}
                isOpen={isModalStudentOpen}
                onClose={closeStudentModal}
                onSave={handleModalStudentSave}
                initialDetails={initialDetails}
                isCourseInfo={isCourseContent}
                isViewMode={isViewMode}
                courseId={courseId}
            />
        </div>
    );
};

export default AssignmentsList;
