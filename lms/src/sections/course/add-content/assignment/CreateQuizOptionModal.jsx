import React from "react";
import modalStyles from "../course-contentModal/modal.module.scss";

const PRIMARY = "#566FE8";
const GRAY = "#CBD5E0";
const RED = "#F56565";

const OptionBtn = ({ active, label, onClick }) => (
    <button
        type="button"
        onClick={onClick}
        className="px-4 py-2 rounded-md border text-sm"
        style={{
            borderColor: active ? PRIMARY : GRAY,
            color: active ? PRIMARY : "#1f2937",
            background: active ? "rgba(86,111,232,0.08)" : "#fff",
            fontWeight: active ? 600 : 500,
        }}
    >
        {label}
    </button>
);

const CreateQuizOptionModal = ({ isOpen, onBack, onClose, onCreate }) => {
    const [mode, setMode] = React.useState("manual"); // manual or ai
    if (!isOpen) return null;

    const handleCreate = () => {
        if (mode === "ai") {
            window.alert("This feature is not yet available. Please create the quiz manually!");
            return;
        }
        onCreate && onCreate("manual");
    };

    return (
        <div className={modalStyles.modalBackdrop} onClick={onClose}>
            <div
                className={modalStyles.modalContent}
                onClick={(e) => e.stopPropagation()}
            >
                <div className={modalStyles.modalHeader} style={{ justifyContent: "flex-start", gap: 12 }}>
                    <button
                        type="button"
                        onClick={onBack}
                        className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-gray-100"
                        aria-label="Back"
                    >
                        ←
                    </button>
                    <h2>Create Assignment</h2>
                </div>

                <div className={modalStyles.modalBody}>
                    <p className="text-gray-500 text-sm mb-4">
                        Users can choose which kind of quiz is generated. It can be either manual quiz or AI generated.
                    </p>

                    <div className="flex gap-3">
                        <OptionBtn
                            active={mode === "manual"}
                            label="Manual create quiz"
                            onClick={() => setMode("manual")}
                        />
                        <OptionBtn
                            active={mode === "ai"}
                            label="AI generate selection"
                            onClick={() => setMode("ai")}
                        />
                    </div>
                </div>

                <div className={modalStyles.modalFooter}>
                    <button className={modalStyles.publishButtonDraft} onClick={onClose}>
                        Cancel
                    </button>
                    <button
                        className={modalStyles.publishButton}
                        onClick={handleCreate}
                    >
                        Create
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CreateQuizOptionModal;
