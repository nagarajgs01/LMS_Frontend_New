import React from "react";
import modalStyles from "../course-contentModal/modal.module.scss";

const PRIMARY = "#566FE8";

const Card = ({ icon, title, subtitle, onClick, selected }) => (
    <button
        type="button"
        onClick={onClick}
        className="flex-1 border rounded-xl p-5 text-left hover:shadow transition-all"
        style={{
            borderColor: selected ? PRIMARY : "rgba(226,232,240,1)",
            boxShadow: selected ? "0 0 0 3px rgba(86,111,232,0.15)" : "none",
        }}
    >
        <div className="flex items-center gap-3">
            <img src={icon} alt="" className="w-8 h-8" />
            <div className="font-semibold">{title}</div>
        </div>
        <div className="text-sm text-gray-500 mt-2">{subtitle}</div>
    </button>
);

const CreateAssignmentTypeModal = ({ isOpen, onClose, onSelect }) => {
    const [picked, setPicked] = React.useState(null);
    if (!isOpen) return null;

    return (
        <div className={modalStyles.modalBackdrop} onClick={onClose}>
            <div
                className={modalStyles.modalContent}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={modalStyles.modalHeader}>
                    <h2>Create Assignment</h2>
                    <button onClick={onClose} className={modalStyles.closeButton}>×</button>
                </div>

                <div className={modalStyles.modalBody}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Card
                            icon="/icons/add-content/note-text.png"
                            title="Exam / Quiz"
                            subtitle="Instructors administer an assessment then collect and scan student work."
                            onClick={() => { setPicked("quiz"); onSelect && onSelect("quiz"); }}
                            selected={picked === "quiz"}
                        />
                        <Card
                            icon="/icons/add-content/menu-board.png"
                            title="Homework / Problem Set"
                            subtitle="Instructors specify a window of time that students can submit their work."
                            onClick={() => { setPicked("homework"); onSelect && onSelect("homework"); }}
                            selected={picked === "homework"}
                        />
                    </div>
                </div>

                <div className={modalStyles.modalFooter}>
                    <button className={modalStyles.publishButtonDraft} onClick={onClose}>
                        Cancel
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateAssignmentTypeModal;
