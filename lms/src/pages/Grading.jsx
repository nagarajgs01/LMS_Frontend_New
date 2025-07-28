import { useState, useRef, useEffect } from "react";
import "./Grading.scss";
import "./GradingPopup.scss";
import CircularProgress from "../sections/grading/CircularProgress";

function MoreMenu({ onBatchDownload, onBatchRating, anchorRef, close }) {
    const menuRef = useRef(null);

    useEffect(() => {
        const handle = (e) => {
            if (
                !menuRef.current?.contains(e.target) &&
                !anchorRef.current?.contains(e.target)
            ) close();
        };
        const esc = (e) => e.key === "Escape" && close();
        document.addEventListener("mousedown", handle);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", handle);
            document.removeEventListener("keydown", esc);
        };
    }, [close, anchorRef]);

    return (
        <ul ref={menuRef} className="dropdown-menu" role="menu">
            <li onClick={onBatchDownload} role="menuitem">Batch Download</li>
            <li onClick={onBatchRating} role="menuitem">Batch Grade</li>
        </ul>
    );
}

const GradingPopup = ({ isOpen, onClose }) => {
    const [score, setScore] = useState(80);

    if (!isOpen) return null;

    const handleOverlayClick = (e) => {
        if (e.target.className === 'grading-popup-overlay') {
            onClose();
        }
    };

    const handlePopupClick = (e) => {
        e.stopPropagation();
    };

    return (
        <div className="grading-popup-overlay" onClick={handleOverlayClick}>
            <div className="grading-popup" onClick={handlePopupClick}>
                <div className="popup-header">
                    <span>Score</span>
                    <button className="close-button" onClick={onClose}>
                        ×
                    </button>
                </div>
                <div className="score-container">
                    <div className="score-slider">
                        <input
                            type="range"
                            min="0"
                            max="100"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            className="slider"
                        />
                        <div className="score-labels">
                            <span>10</span>
                            <span>25</span>
                            <span>50</span>
                            <span>75</span>
                            <span>100</span>
                        </div>
                    </div>
                    <div className="score-input">
                        <input
                            type="number"
                            value={score}
                            onChange={(e) => setScore(e.target.value)}
                            min="0"
                            max="100"
                        />
                        <button className="auto-grade">Auto Grade</button>
                    </div>
                </div>
                <div className="comments-section">
                    <span>Comments</span>
                    <textarea placeholder="Add your comments here..."></textarea>
                    <div className="ai-comments">
                        <img src="/icons/grading/ai_comments.png" alt="AI" />
                        <button className="ai-comments-button">AI Comments</button>
                    </div>
                </div>
                <div className="upload-section">
                    <span>Upload files</span>
                    <div className="upload-box">
                        <input
                            type="file"
                            id="file-upload"
                            accept=".jpg,.png"
                            style={{ display: 'none' }}
                            onChange={(e) => {
                                const files = e.target.files;
                                if (files && files.length > 0) {
                                    // Check file size
                                    if (files[0].size > 500 * 1024) { // 500kb in bytes
                                        alert('File size exceeds 500kb limit');
                                        return;
                                    }
                                    // Handle the file upload here
                                    console.log('File selected:', files[0].name);
                                }
                            }}
                        />
                        <img src="/icons/grading/upload.png" alt="Upload" />
                        <p>Drag and drop files here or <span className="choose-link" onClick={() => document.getElementById('file-upload').click()}>choose</span> file to upload</p>
                        <p className="file-info">Max file size is 500kb. Supported file types are .jpg and .png</p>
                    </div>
                </div>
                <div className="popup-footer">
                    <button className="cancel" onClick={onClose}>Cancel</button>
                    <button className="publish">Publish</button>
                </div>
            </div>
        </div>
    );
};
const Grading = () => {
    const [isCorrected, setIsCorrected] = useState(true);
    const [activeStudent, setActiveStudent] = useState(0);
    const [isGradingPopupOpen, setIsGradingPopupOpen] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const moreBtnRef = useRef(null);

    const GradingStudentList = [
        {
            id: 1,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: true,
            isCorrected: true
        },
        {
            id: 2,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: false,
            isCorrected: true
        },
        {
            id: 3,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: true,
            isCorrected: true
        },
        {
            id: 4,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: true,
            isCorrected: true
        },
        {
            id: 5,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: false,
            isCorrected: false
        },
        {
            id: 6,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: true,
            isCorrected: false
        },
        {
            id: 7,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: true,
            isCorrected: false
        },
        {
            id: 8,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: "Mia Watson",
            student_email: "mia@mercure.studio",
            isSubmitted: false,
            isCorrected: false
        }
    ]

    return (
        <div className="grading-container">
            <div className="grading-main-content">
                <div className="grading-content">
                    <div className="grading-header">
                        <h1>[CS01]Computer Science</h1>
                        <img className="courses-dropdown-icon" src="/icons/grading/arrow-down.png" alt="arrow-down" />
                        <div className="spacer" />
                        <div className="roster-header-search">
                            <img src="/icons/roster/search.png" alt="search" />
                            <input type="text" placeholder="Search" />
                        </div>
                    </div>
                    <div className="grading-body">
                        <div className="grading-body-list">
                            <div className="grading-body-list-header">
                                <h1>All File</h1>
                                <img src="/icons/roster/arrow-down.png" alt="arrow-down" />
                                <div className="spacer" />
                                <div className="corrected-box">
                                    <p className={!isCorrected ? "active" : ""} onClick={() => { setIsCorrected(false); setActiveStudent(0) }}>Ungraded</p>
                                    <p className={isCorrected ? "active" : ""} onClick={() => { setIsCorrected(true); setActiveStudent(0) }}>Graded</p>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
                            <div className="homework-header">
                                <h1>Homework</h1>
                                {isCorrected ? <p>Graded</p> : <p style={{ backgroundColor: "#ED8936" }}>Ungraded</p>}
                                <div className="spacer" />
                                <div style={{ position: "relative" }}>
                                    <img
                                        ref={moreBtnRef}
                                        className="cursor-pointer"
                                        src="/icons/roster/more.png"
                                        alt="more"
                                        onClick={() => setMenuOpen((v) => !v)}
                                    />
                                    {menuOpen && (
                                        <MoreMenu
                                            anchorRef={moreBtnRef}
                                            close={() => setMenuOpen(false)}
                                            onBatchDownload={() => { /* TODO */ }}
                                            onBatchRating={() => { /* TODO */ }}
                                        />
                                    )}
                                </div>
                            </div>
                            <div className="grading-body-list-items">
                                {GradingStudentList.filter((studentItem) => studentItem.isCorrected === isCorrected).map((studentItem, index) => (
                                    <div className={`grading-body-list-item ${activeStudent === index ? "active" : ""}`} key={index} onClick={() => setActiveStudent(index)}>
                                        <div className="grading-body-list-item-header">
                                            <img className="profile" src={studentItem.student_profile} alt="profile" />
                                            <div className="profile-info">
                                                <h1>{studentItem.student_name}</h1>
                                                <p>{studentItem.student_email}</p>
                                            </div>
                                            <div className="spacer"></div>
                                            <p style={{ backgroundColor: studentItem.isSubmitted ? "#48BB78" : "#F56565" }}>{studentItem.isSubmitted ? "Submitted" : "Not Submitted"}</p>
                                        </div>

                                    </div>
                                ))
                                }
                            </div>
                            <div className="horizontal-divider"></div>
                            <div className="homework-header">
                                <h1>Homework</h1>
                                {isCorrected ? <p>Graded</p> : <p style={{ backgroundColor: "#ED8936" }}>Ungraded</p>}
                                <div className="spacer" />
                                <img className="cursor-pointer" src="/icons/roster/more.png" alt="more" />
                            </div>
                            <div className="homework-analysis-uncorrected">
                                <CircularProgress percentage={40} color="#ED8936" />
                                <div className="uncorrected-counts">
                                    {isCorrected ? <h1>Graded</h1> : <h1>Ungraded</h1>}
                                    <p>32/50</p>
                                </div>
                                <div className="uncorrected-counts">
                                    <h1>Deadline</h1>
                                    <p>2025/03/19</p>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
                            <div className="homework-header">
                                <h1>Lab Manual</h1>
                                {isCorrected ? <p>Graded</p> : <p style={{ backgroundColor: "#ED8936" }}>Ungraded</p>}
                                <div className="spacer" />
                                <img className="cursor-pointer" src="/icons/roster/more.png" alt="more" />
                            </div>
                            <div className="homework-analysis-uncorrected">
                                <CircularProgress percentage={100} color="#48BB78" />
                                <div className="uncorrected-counts">
                                    {isCorrected ? <h1>Graded</h1> : <h1>Ungraded</h1>}
                                    <p>50/50</p>
                                </div>
                                <div className="uncorrected-counts">
                                    <h1>Average Score</h1>
                                    <p>80.5</p>
                                </div>
                            </div>
                        </div>
                        <div className="grading-body-content">
                            <div className="grading-body-content-header">
                                <img className="profile-image" src={GradingStudentList[activeStudent].student_profile} alt="profile" />
                                <div className="profile-info">
                                    <h1>{GradingStudentList[activeStudent].student_name}</h1>
                                    <p>{GradingStudentList[activeStudent].student_email}</p>
                                </div>
                                <div className="task-tab">
                                    <h1>Task</h1>
                                    <p>Homework</p>
                                </div>
                                <div className="task-tab">
                                    <h1>Submission time</h1>
                                    <p>2025/03/19 23:59</p>
                                </div>
                                <div className="spacer"></div>
                                <div className="action-box">
                                    <img className="cursor-pointer" src="/icons/grading/edit.png" alt="edit" />
                                    <img className="cursor-pointer" src="/icons/grading/archive.png" alt="archive" />
                                    <div className="star-box">
                                        <img src="/icons/grading/star.png" alt="star" />
                                    </div>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
                            <div className="grading-student-submission-content">
                                <h1>What is Programming?</h1>
                                <p>
                                    In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most.
                                    Normally, we teach on Khan Academy using videos, but here in programming land, we teach with something we call "talk-throughs". A talk-through is like a video, but it's actually interactive- you can pause at any time if you want to play with the code yourself, and you can spin-off if you want to make your own version of what we made. Here's an animated GIF of a talk-through (there will be sound in the actual talk-throughs!):
                                </p>
                                <div className="image-box">
                                    <img src="/icons/grading/submission-image.png" alt="submission-image" />
                                </div>
                            </div>
                            <div className="spacer" />
                            <div className="next-page-area">
                                <p>Next Page</p>
                                <img src="/icons/grading/arrow-right.png" alt="arrow-right" />
                            </div>
                        </div>
                    </div>
                </div>
                <div className="grading-ai-assistant">
                    <div className="grading-ai-assistant-header">
                        <img src="/icons/course/AI_blue.png" alt="AI-icon" />
                        <p>AI Course</p>
                        <div className="spacer" />
                        <img className="cursor-pointer" src="/icons/course/rotate-right.png" alt="arrow-right" />
                        <img className="cursor-pointer" src="/icons/course/setting-4.png" alt="setting" />
                    </div>
                    <div className="grading-ai-assistant-suggestions">
                        <div className="suggestion-box">
                            <p>Rating suggestions</p>
                            <img src="/icons/roster/suggestion.png" alt="suggestion" />
                        </div>
                        <div className="suggestion-box">
                            <p>Error Detection</p>
                            <img src="/icons/roster/suggestion.png" alt="suggestion" />
                        </div>
                        <div className="suggestion-box">
                            <p>Job Statistics</p>
                            <img src="/icons/roster/suggestion.png" alt="suggestion" />
                        </div>
                    </div>
                    <div className="spacer" />
                    <div className="grading-ai-assistant-footer">
                        <div className="continue-box">
                            <p>Continue chatting</p>
                            <img src="/icons/course/summary.png" alt="summarize" />
                        </div>
                        <div className="spacer" />
                        <img className="cursor-pointer" src="/icons/course/archive-add.png" alt="archive-add" />
                        <img className="cursor-pointer" src="/icons/course/copy.png" alt="copy" />
                    </div>
                </div>
            </div>
            <div className="grading-footer-container">
                <div className="grading-footer">
                    <img className="footer-icon" src="/icons/grading/footer1.png" alt="footer1" />
                    <img className="footer-icon" src="/icons/grading/footer2.png" alt="footer2" />
                    <img className="footer-icon" src="/icons/grading/footer3.png" alt="footer3" />
                    <img className="footer-icon" src="/icons/grading/footer4.png" alt="footer4" />
                    <img src="/icons/grading/horizontal_line.png" alt="footer5" />
                    <div className="grading-footer-actions" onClick={() => setIsGradingPopupOpen(true)}>
                        <img src="/icons/grading/edit_v2.png" alt="edit" />
                        <p>Grading</p>
                    </div>
                    <GradingPopup
                        isOpen={isGradingPopupOpen}
                        onClose={() => setIsGradingPopupOpen(false)}
                    />
                </div>
            </div>
        </div>
    )
}

export default Grading;