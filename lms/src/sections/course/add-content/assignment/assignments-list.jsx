import React, { useState, useEffect, forwardRef } from "react";
import styles from "./styles.module.scss";

import AssignmentModal from "./assignmentModule";
import CreateAssignmentTypeModal from "./createAssignmentTypeModal";
import CreateQuizOptionModal from "./CreateQuizOptionModal";
import QuizInitModal from "./QuizInitModal";

import { getBadgeColor, ASSIGNMENT_TYPES } from "./assignment_CRUD_utils";
import { getAssignmentContents, normalizeAssignmentItems } from "./assignment_CRUD_utils";

import { useNavigate, useParams } from "react-router-dom";

const isQuizItem = (a) =>
    a?.kind === "quiz" ||
    a?.isQuiz === true ||
    a?.quizId != null ||
    String(a?.id || "").startsWith("quiz-") ||
    a?.type === "Quiz" ||
    a?.type === "quiz" ||
    a?.criteria === "Quiz";

const normalizeQuizIdForDelete = (a) => {
    if (!a) return null;
    if (typeof a.id === "string" && a.id.startsWith("quiz-")) return a.id;
    if (a.quizId != null) return `quiz-${a.quizId}`;
    return a.id ?? null;
};


const AssignmentsList = forwardRef(
    (
        {
            value = [],
            onChange,
            onDelete,
            isCourseContent,
            assignmentFiles,
            onQuizClick,
            isViewMode,
        },
        ref
    ) => {
        const [assignments, setAssignments] = useState(value || []);

        // modals
        const [isModalOpen, setIsModalOpen] = useState(false);
        const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
        const [isQuizOptionModalOpen, setIsQuizOptionModalOpen] = useState(false);
        const [isQuizInitOpen, setIsQuizInitOpen] = useState(false);

        const [activeIndex, setActiveIndex] = useState(null);
        const [initialDetails, setInitialDetails] = useState({
            title: "",
            dueTime: "",
            type: ASSIGNMENT_TYPES[0],
            contents: [],
        });

        const navigate = useNavigate();
        const { courseId } = useParams();

        useEffect(() => {
            setAssignments(value || []);
        }, [value]);

        useEffect(() => {
            if (activeIndex != null && assignments[activeIndex]) {
                setInitialDetails(assignments[activeIndex]);
            } else {
                setInitialDetails({
                    title: "",
                    dueTime: "",
                    type: ASSIGNMENT_TYPES[0],
                    contents: [],
                });
            }
        }, [activeIndex, assignments]);

        const update = (next) => {
            setAssignments(next);
            onChange && onChange(next);
        };

        const openModal = () => setIsModalOpen(true);
        const closeModal = () => setIsModalOpen(false);

        const openTypeChooser = () => setIsTypeModalOpen(true);
        const closeTypeChooser = () => setIsTypeModalOpen(false);

        const openQuizOptions = () => setIsQuizOptionModalOpen(true);
        const closeQuizOptions = () => setIsQuizOptionModalOpen(false);

        const openQuizInit = () => setIsQuizInitOpen(true);
        const closeQuizInit = () => setIsQuizInitOpen(false);

        const handleModalSave = (assignment) => {
            if (!assignment) return;

            if (activeIndex == null) {
                // add new assignment
                update([
                    ...assignments,
                    {
                        ...assignment,
                        id: assignment.id ?? Date.now(),
                        status: assignment.status || "N",
                    },
                ]);
            } else {
                // edit existing assignment
                const next = [...assignments];
                next[activeIndex] = { ...next[activeIndex], ...assignment };
                update(next);
            }

            setActiveIndex(null);
        };

        const handleAddNew = () => {
            setActiveIndex(null);
            setInitialDetails({
                title: "",
                dueTime: "",
                type: ASSIGNMENT_TYPES[0],
                contents: [],
                status: "N",
                isGroup: false,
            });

            setTimeout(() => openTypeChooser(), 0);
        };

        const handleDeleteAssignment = (e, originalIndex) => {
            e.stopPropagation();
            if (isViewMode) return;

            const ok = window.confirm("Are you sure you want to delete this assignment?");
            if (!ok) return;

            const target = assignments[originalIndex];
            if (!target) return;


            const next = assignments
                .map((a, idx) => {
                    if (idx !== originalIndex) return a;

                    if (a.status === "L" || a.status === "E") return { ...a, status: "D" };
                    return { ...a, __remove: true };
                })
                .filter((a) => !a.__remove);

            update(next);

            const idForParent = isQuizItem(target) ? normalizeQuizIdForDelete(target) : target.id;
            onDelete && onDelete(idForParent);
        };

        const visibleAssignments = (assignments || []).filter((a) => !a || a.status !== "D");

        return (
            <div
                className={`${styles.card} ${visibleAssignments.length === 0 ? "hover:bg-gray-50" : ""}`}
                ref={ref}
            >
                <div className={styles.sectionHeaderRow}>
                    <h3>{isCourseContent ? "All Assignments" : "Weekly Assignments"}</h3>

                    {!isCourseContent && !isViewMode && (
                        <button
                            type="button"
                            className={styles.lightActionBtn}
                            onClick={handleAddNew}
                            title="Add assignment"
                        >
                            Add new
                        </button>
                    )}
                </div>

                {visibleAssignments.length === 0 && !isCourseContent && !isViewMode && (
                    <div
                        className={styles.dashedPlaceholder}
                        onClick={() => {
                            setInitialDetails({
                                title: "",
                                dueTime: "",
                                type: ASSIGNMENT_TYPES[0],
                                contents: [],
                                status: "N",
                            });
                            openTypeChooser();
                        }}
                    >
                        <div className={styles.placeholderInner}>
                            <div className={styles.plusCircle}>+</div>
                            <span>{"Adding New Content"}</span>
                        </div>
                    </div>
                )}

                <div className="flex flex-col gap-2">
                    {visibleAssignments.map((a) => {
                        const originalIndex = assignments.findIndex((x) => x?.id === a?.id);

                        const handleRowClick = async () => {
                            const quiz = isQuizItem(a);

                            if (quiz) {
                                if (typeof onQuizClick === "function") {
                                    onQuizClick(a);
                                    return;
                                }

                                const quizId = a.quizId ?? (typeof a.id === "string" ? a.id.replace("quiz-", "") : a.id);
                                if (!quizId) return;

                                sessionStorage.setItem("current_quiz_id", String(Number(quizId)));
                                navigate(`/course/${courseId}/create-quiz`, {
                                    state: { quizId: Number(quizId), fromAssignments: true },
                                });
                                return;
                            }

                            setActiveIndex(originalIndex);

                            try {
                                const token = JSON.parse(localStorage.getItem("user"))?.accessToken;
                                const raw = await getAssignmentContents(a.id, token);
                                const formattedContents = normalizeAssignmentItems(raw, assignmentFiles);

                                setInitialDetails({
                                    ...a,
                                    contents: formattedContents,
                                });
                            } catch (err) {
                                console.error("Failed loading assignment contents:", err);
                                setInitialDetails(a);
                            }

                            openModal();
                        };

                        return (
                            <div
                                key={a.id}
                                className="flex items-center justify-between px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
                                onClick={handleRowClick}
                            >
                                <div className="flex items-center gap-2">
                                    <div className="flex items-center gap-2 w-[110px]">
                                        <span
                                            className={`flex items-center px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(
                                                a.type || a.criteria || (isQuizItem(a) ? "Quiz" : "Assignment")
                                            )}`}
                                        >
                                            {a.type || a.criteria || (isQuizItem(a) ? "Quiz" : "Assignment")}
                                        </span>
                                    </div>

                                    <span className="text-sm text-gray-800">
                                        {a.weekLabel ? `(${a.weekLabel}) ` : ""}
                                        {a.title}
                                    </span>
                                </div>

                                {!isCourseContent && !isViewMode && (
                                    <button
                                        className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-400 cursor-pointer transition-colors duration-200 bg-[rgba(226,232,240,1)]"
                                        onClick={(e) => {
                                            e.stopPropagation();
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
                    key={isModalOpen ? "open" : "closed"}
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

                        if (type === "homework") {
                            setTimeout(() => openModal(), 0);
                            return;
                        }

                        if (type === "quiz") {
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
                    onCreate={() => {
                        closeQuizOptions();
                        openQuizInit();
                    }}
                />

                <QuizInitModal
                    isOpen={isQuizInitOpen}
                    onBack={() => {
                        closeQuizInit();
                        openQuizOptions();
                    }}
                    onClose={closeQuizInit}
                    courseId={courseId}
                    onCreated={(quizId, meta) => {
                        const prefill = {
                            title: meta?.title || "",
                            checkIntegrity: !!meta?.integrityOn,
                            quizId: Number(quizId),
                        };

                        sessionStorage.setItem("quiz_prefill", JSON.stringify(prefill));
                        sessionStorage.setItem("current_quiz_id", String(Number(quizId)));

                        closeQuizInit();

                        navigate(`/course/${courseId}/create-quiz`, {
                            state: { prefill, quizId: Number(quizId) },
                        });
                    }}
                />
            </div>
        );
    }
);

export default AssignmentsList;
