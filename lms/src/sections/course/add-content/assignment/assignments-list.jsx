import React, { useState, useEffect } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';
import { getBadgeColor } from './assignment_CRUD_utils';
import { ASSIGNMENT_TYPES } from './assignment_CRUD_utils';
import { getAssignmentContents, normalizeAssignmentItems } from "./assignment_CRUD_utils";


import CreateAssignmentTypeModal from './createAssignmentTypeModal';
import CreateQuizOptionModal from './CreateQuizOptionModal';
import QuizInitModal from './QuizInitModal';
import { useNavigate, useParams } from 'react-router-dom';

const isQuizItem = (a) =>
    a?.isQuiz === true ||
    a?.quizId != null ||
    a?.type === 'Quiz' ||
    a?.type === 'quiz' ||
    a?.criteria === 'Quiz';

const AssignmentsList = ({
    ref,
    value = [],
    onChange,
    onDelete,
    isCourseContent, assignmentFiles,
    onQuizClick,
    isViewMode,
}) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
    const [isQuizOptionModalOpen, setIsQuizOptionModalOpen] = useState(false);
    const [isQuizInitOpen, setIsQuizInitOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);
    const [initialDetails, setInitialDetails] = useState({
        title: '',
        dueTime: '',
        type: ASSIGNMENT_TYPES[0],
        contents: [],
    });

    const navigate = useNavigate();
    const { courseId } = useParams();



    useEffect(() => {
        setAssignments(value || []);
    }, [value]);

    useEffect(() => {
        setInitialDetails(
            activeIndex !== null && assignments[activeIndex]
                ? assignments[activeIndex]
                : { title: '', dueTime: '', type: ASSIGNMENT_TYPES[0], contents: [] }
        );
    }, [activeIndex, assignments]);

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

    const openTypeChooser = () => setIsTypeModalOpen(true);
    const closeTypeChooser = () => setIsTypeModalOpen(false);

    const openQuizOptions = () => setIsQuizOptionModalOpen(true);
    const closeQuizOptions = () => setIsQuizOptionModalOpen(false);

    const openQuizInit = () => setIsQuizInitOpen(true);
    const closeQuizInit = () => setIsQuizInitOpen(false);

    const handleModalSave = (assignment) => {
        if (!assignment) return;
        if (activeIndex === null) {
            // add new assignment
            update([
                ...assignments,
                { ...assignment, id: Date.now(), status: assignment.status || 'N' },
            ]);
        } else {
            // edit existing assignment
            const updatedAssignments = [...assignments];
            updatedAssignments[activeIndex] = {
                ...updatedAssignments[activeIndex],
                ...assignment,
            };
            update(updatedAssignments);
        }
        // reset index after saving
        setActiveIndex(null);
    };

    const handleAddNewAssignment = () => {
        setActiveIndex(null);
        setInitialDetails({
            title: '',
            dueTime: '',
            type: ASSIGNMENT_TYPES[0],
            contents: [],
            status: 'N',
            isGroup: false,
        });
        setTimeout(() => {
            openTypeChooser();
        }, 0);
    };

    const handleDeleteAssignment = (e, originalIndex) => {
        e.stopPropagation();
        const confirm = window.confirm(
            'Are you sure you want to delete this assignment?'
        );
        if (!confirm) return;

        const target = assignments[originalIndex];
        if (!target) return;

        const updatedAssignments = assignments.map((a, idx) =>
            idx === originalIndex ? { ...a, status: 'D' } : a
        );

        update(updatedAssignments);
        onDelete && onDelete(target.id);
    };

    const visibleAssignments = assignments.filter(
        (a) => !a || a.status !== 'D'
    );

    return (
        <div
            className={`${styles.card} ${visibleAssignments.length === 0 ? 'hover:bg-gray-50' : ''
                }`}
            ref={ref}
        >
            <div className={styles.sectionHeaderRow}>
                <h3>{isCourseContent ? 'All Assignments' : 'Weekly Assignments'}</h3>
                {!isCourseContent && (
                    <button
                        type="button"
                        className={styles.lightActionBtn}
                        onClick={handleAddNewAssignment}
                        title="Add assignment"
                    >
                        Add new
                    </button>
                )}
            </div>
            {visibleAssignments.length === 0 && !isCourseContent && (
                <div
                    className={styles.dashedPlaceholder}
                    onClick={() => {
                        setInitialDetails({
                            title: '',
                            dueTime: '',
                            type: ASSIGNMENT_TYPES[0],
                            contents: [],
                            status: 'N',
                        });
                        openModal();
                    }}
                >
                    <div className={styles.placeholderInner}>
                        <div className={styles.plusCircle}>+</div>
                        <span>{'Adding New Content'}</span>
                    </div>
                </div>
            )}
            <div className="flex flex-col gap-2">
                {visibleAssignments.map((a) => {
                    const originalIndex = assignments.findIndex(
                        (item) => item.id === a.id
                    );

                    const handleRowClick = async () => {
                        console.log('clicked row:', a);

                        const quiz = isQuizItem(a);

                        // 1. 先处理 quiz 的逻辑
                        if (quiz) {
                            if (typeof onQuizClick === 'function') {
                                onQuizClick(a);
                            } else {
                                const quizId = a.quizId || a.id;
                                if (quizId) {
                                    sessionStorage.setItem(
                                        'current_quiz_id',
                                        String(Number(quizId))
                                    );
                                    navigate(`/course/${courseId}/create-quiz`, {
                                        state: { quizId: Number(quizId), fromAssignments: true },
                                    });
                                } else {
                                    console.warn(
                                        'Quiz row clicked but no quizId / id on item',
                                        a
                                    );
                                }
                            }
                            return;
                        }

                        // 2. 非 quiz 的 assignment
                        console.log('👉 Opening assignment:', a);

                        setActiveIndex(originalIndex);

                        try {
                            const token = JSON.parse(localStorage.getItem('user'))?.accessToken;

                            const raw = await getAssignmentContents(a.id, token);

                            const formattedContents = normalizeAssignmentItems(
                                raw,
                                assignmentFiles
                            );

                            setInitialDetails({
                                ...a,
                                contents: formattedContents,
                            });
                        } catch (error) {
                            console.error('Failed loading assignment contents:', error);
                            // 可选：失败时至少把原始信息放进去
                            setInitialDetails(a);
                        }

                        openModal();
                    };

                    return (
                        <div
                            key={a.id}
                            className="flex items-center justify-between  px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
                            onClick={handleRowClick}
                        >
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-2 w-[110px]">
                                    <span
                                        className={`flex items-center  px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(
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
                            {!isCourseContent && (
                                <button
                                    className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-400 cursor-pointer transition-colors duration-200 bg-[rgba(226,232,240,1)]"
                                    onClick={(e) => {
                                        e.stopPropagation(); // 防止点垃圾桶触发行点击
                                        handleDeleteAssignment(e, originalIndex);
                                    }}
                                >
                                    <img src="/icons/trash.png" alt="delete-unit" />
                                </button>
                            )}
                        </div>
                    );
                })}

            </div>
            <AssignmentModal
                key={isModalOpen ? 'open' : 'closed'}
                isOpen={isModalOpen}
                onClose={closeModal}
                onSave={handleModalSave}
                initialDetails={initialDetails}
                isCourseInfo={isCourseContent}
            />

            <CreateAssignmentTypeModal
                isOpen={isTypeModalOpen}
                onClose={closeTypeChooser}
                onSelect={(type) => {
                    closeTypeChooser();
                    if (type === 'homework') {
                        setTimeout(() => openModal(), 0);
                    } else if (type === 'quiz') {
                        openQuizOptions();
                    }
                }}
            />

            <CreateQuizOptionModal
                isOpen={isQuizOptionModalOpen}
                onBack={() => {
                    closeQuizOptions();
                    openTypeChooser();
                }}
                onClose={closeQuizOptions}
                onCreate={(mode) => {
                    closeQuizOptions();
                    setIsQuizInitOpen(true);
                }}
            />
            <QuizInitModal
                isOpen={isQuizInitOpen}
                onBack={() => {
                    setIsQuizInitOpen(false);
                    openQuizOptions();
                }}
                onClose={() => setIsQuizInitOpen(false)}
                courseId={courseId}
                onCreated={(quizId, meta) => {
                    const prefill = {
                        title: meta?.title || '',
                        checkIntegrity: !!meta?.integrityOn,
                        quizId: Number(quizId),
                    };
                    sessionStorage.setItem('quiz_prefill', JSON.stringify(prefill)); // {"quizId":123,...}
                    sessionStorage.setItem(
                        'current_quiz_id',
                        String(Number(quizId))
                    );
                    setIsQuizInitOpen(false);
                    navigate(`/course/${courseId}/create-quiz`, {
                        state: { prefill, quizId: Number(quizId) },
                    });
                }}
            />
        </div>
    );
};

export default AssignmentsList;
