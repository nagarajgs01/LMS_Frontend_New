import { useState, useRef, useEffect } from "react";
import "./Grading.scss";
import "./GradingPopup.scss";
import CircularProgress from "../sections/grading/CircularProgress";
import axios from "axios";
import { useAuth } from "../contexts/AuthContext";

// Dummy course list, replace with API later
const courseOptions = [
    { id: 1, code: "CS01", name: "Computer Science" },
    { id: 2, code: "BIO04", name: "Biology" },
];

const fileOptions = [
    { id: "homework", label: "Homework" },
    { id: "assignments", label: "Assignments" },
    { id: "inclass", label: "In Class ICE" },
];

function CourseMenu({ anchorRef, visible, onSelect, close }) {
    const menuRef = useRef(null);

    useEffect(() => {
        if (!visible) return;
        const handle = (e) => {
            if (
                !menuRef.current?.contains(e.target) &&
                !anchorRef.current?.contains(e.target)
            )
                close();
        };
        const esc = (e) => e.key === "Escape" && close();
        document.addEventListener("mousedown", handle);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", handle);
            document.removeEventListener("keydown", esc);
        };
    }, [visible, close, anchorRef]);

    if (!visible) return null;

    return (
        <ul ref={menuRef} className="dropdown-menu course-dropdown" role="menu">
            {courseOptions.map((c) => (
                <li
                    key={c.id}
                    role="menuitem"
                    onClick={() => {
                        onSelect(c);
                        close();
                    }}
                >
                    [{c.code}]{c.name}
                </li>
            ))}
        </ul>
    );
}

function FileMenu({ anchorRef, visible, onSelect, close }) {
    const menuRef = useRef(null);

    useEffect(() => {
        if (!visible) return;
        const handle = (e) => {
            if (
                !menuRef.current?.contains(e.target) &&
                !anchorRef.current?.contains(e.target)
            )
                close();
        };
        const esc = (e) => e.key === "Escape" && close();
        document.addEventListener("mousedown", handle);
        document.addEventListener("keydown", esc);
        return () => {
            document.removeEventListener("mousedown", handle);
            document.removeEventListener("keydown", esc);
        };
    }, [visible, close, anchorRef]);

    if (!visible) return null;

    return (
        <ul ref={menuRef} className="dropdown-menu file-dropdown" role="menu">
            {fileOptions.map((f) => (
                <li
                    key={f.id}
                    role="menuitem"
                    onClick={() => {
                        onSelect(f);
                        close();
                    }}
                >
                    {f.label}
                </li>
            ))}
        </ul>
    );
}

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
    const [courseMenuOpen, setCourseMenuOpen] = useState(false);
    const [currentCourse, setCurrentCourse] = useState(courseOptions[0]);
    const courseBtnRef = useRef(null);
    const fileBtnRef = useRef(null);
    const [fileMenuOpen, setFileMenuOpen] = useState(false);
    const [currentFileType, setCurrentFileType] = useState(fileOptions[0]);
    const [menuOpen, setMenuOpen] = useState(false);
    const [assignmentData, setAssignmentData] = useState([]);
    //const moreBtnRef = useRef(null);
    const { user } = useAuth();
    const VITE_API_DOMAIN_NAME = import.meta.env.VITE_API_DOMAIN_NAME;

    // Function to fetch assignment data from API
    const fetchAssignmentData = async () => {
        try {
            // Fetch assignment data from API. Need to update the course id
            const response = await axios.get(`${VITE_API_DOMAIN_NAME}/assignment/selectByCourseId/1`, {
                headers: {
                    'token': user.accessToken,
                    'X-Timezone': 'America/New_York'
                }
            });
            // console.log('Full response:', response.data);

            // Extract assignments from the nested structure
            let allAssignments = [];
            if (response.data.data && Array.isArray(response.data.data)) {
                // Flatten the assignments from all course content sections
                allAssignments = response.data.data.flatMap(courseContent =>
                    courseContent.assignments || []
                );
            } else {
                console.error('Unexpected response structure:', response.data);
                return [];
            }

            console.log('All assignments:', allAssignments);

            // Extract only id, description, and title from the assignments
            const filteredData = allAssignments.map(assignment => ({
                id: assignment.id,
                description: assignment.description,
                title: assignment.title
            }));

            // console.log('Filtered data:', filteredData);

            // Fetch submission records for each assignment
            const assignmentsWithSubmissions = await Promise.all(
                filteredData.map(async (assignment) => {
                    try {
                        const submissionResponse = await axios.get(
                            `${VITE_API_DOMAIN_NAME}/assignmentSubmission/selectAll?assignmentId=${assignment.id}`,
                            {
                                headers: {
                                    'token': user.accessToken,
                                    'X-Timezone': 'America/New_York'
                                }
                            }
                        );
                        // console.log(`Submissions for assignment ${assignment.id}:`, submissionResponse.data);

                        // Check if submission response has the expected structure
                        let submissionsArray = [];
                        if (submissionResponse.data && submissionResponse.data.data && Array.isArray(submissionResponse.data.data)) {
                            submissionsArray = submissionResponse.data.data;
                        } else if (Array.isArray(submissionResponse.data)) {
                            submissionsArray = submissionResponse.data;
                        } else {
                            console.log(`No submissions or unexpected structure for assignment ${assignment.id}:`, submissionResponse.data);
                            submissionsArray = [];
                        }

                        // Fetch student information for each submission
                        const submissionsWithStudentInfo = await Promise.all(
                            submissionsArray.map(async (submission) => {
                                try {
                                    const studentResponse = await axios.get(
                                        `https://xlearnedu.com:8080/api/user/selectById/${submission.studentId}`,
                                        {
                                            headers: {
                                                'token': user.accessToken,
                                                'X-Timezone': 'America/New_York'
                                            }
                                        }
                                    );
                                    return {
                                        ...submission,
                                        studentName: studentResponse.data.data.name,
                                        studentEmail: studentResponse.data.data.email
                                    };
                                } catch (studentError) {
                                    console.error(`Error fetching student info for studentId ${submission.studentId}:`, studentError);
                                    return {
                                        ...submission,
                                        studentName: 'Unknown',
                                        studentEmail: 'Unknown'
                                    };
                                }
                            })
                        );

                        return {
                            ...assignment,
                            submissions: submissionsWithStudentInfo
                        };
                    } catch (submissionError) {
                        console.error(`Error fetching submissions for assignment ${assignment.id}:`, submissionError);
                        return {
                            ...assignment,
                            submissions: []
                        };
                    }
                })
            );

            setAssignmentData(assignmentsWithSubmissions);
            console.log('Filtered data with submissions:', assignmentsWithSubmissions);
            return assignmentsWithSubmissions;
        } catch (error) {
            console.error('Error fetching assignment data:', error);
            return [];
        }
    };

    // Fetch data when component mounts
    useEffect(() => {
        fetchAssignmentData();
    }, []);

    // Original static data - commented out
    // const GradingStudentList = [
    //     {
    //         id: 1,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: true
    //     },
    //     {
    //         id: 2,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: false,
    //         isCorrected: true
    //     },
    //     {
    //         id: 3,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: true
    //     },
    //     {
    //         id: 4,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: true
    //     },
    //     {
    //         id: 5,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: false,
    //         isCorrected: false
    //     },
    //     {
    //         id: 6,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: false
    //     },
    //     {
    //         id: 7,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: true,
    //         isCorrected: false
    //     },
    //     {
    //         id: 8,
    //         student_profile: "/icons/grading/avatar_base.png",
    //         student_name: "Mia Watson",
    //         student_email: "mia@mercure.studio",
    //         isSubmitted: false,
    //         isCorrected: false
    //     }
    // ]

    // Generate GradingStudentList from API data
    const GradingStudentList = assignmentData.flatMap(assignment =>
        assignment.submissions.map(submission => ({
            id: submission.id || submission.submissionId,
            student_profile: "/icons/grading/avatar_base.png",
            student_name: submission.studentName,
            student_email: submission.studentEmail,
            isSubmitted: true, // If there's a submission, it's submitted
            isCorrected: submission.grade !== null && submission.grade !== undefined && submission.grade !== '',
            // dummy placeholders
            submitTime: "May 15 · 19:00", // replace with api
            score: "0/60", // replace with api
        }))
    );


    return (
        <div className="grading-container">
            <div className="grading-main-content">
                <div className="grading-content">
                    <div className="grading-header">
                        <div
                            ref={courseBtnRef}
                            className="course-title"
                            onClick={() => setCourseMenuOpen((v) => !v)}
                        >
                            <h1>[{currentCourse.code}]{currentCourse.name}</h1>
                            <img
                                className="courses-dropdown-icon"
                                src="/icons/grading/arrow-down.png"
                                alt="courses"
                            />
                            <CourseMenu
                                anchorRef={courseBtnRef}
                                visible={courseMenuOpen}
                                onSelect={(c) => setCurrentCourse(c)}
                                close={() => setCourseMenuOpen(false)}
                            />
                        </div>
                        <div className="spacer" />
                        <div className="roster-header-search">
                            <img src="/icons/roster/search.png" alt="search" />
                            <input type="text" placeholder="Search" />
                        </div>
                    </div>
                    <div className="grading-body">
                        <div className="grading-body-list">
                            <div className="grading-body-list-header">
                                <div
                                    ref={fileBtnRef}
                                    className="file-title"
                                    onClick={() => setFileMenuOpen(v => !v)}
                                >
                                    <h1>{currentFileType.label}</h1>
                                    <img src="/icons/roster/arrow-down.png" alt="arrow" />

                                    <FileMenu
                                        anchorRef={fileBtnRef}
                                        visible={fileMenuOpen}
                                        onSelect={f => setCurrentFileType(f)}
                                        close={() => setFileMenuOpen(false)}
                                    />
                                </div>
                                <div className="spacer" />
                                <div className="corrected-box">
                                    <p
                                        className={!isCorrected ? "active" : ""}
                                        onClick={() => { setIsCorrected(false); setActiveStudent(0) }}
                                    >
                                        Ungraded
                                    </p>
                                    <p
                                        className={isCorrected ? "active" : ""}
                                        onClick={() => { setIsCorrected(true); setActiveStudent(0) }}
                                    >
                                        Graded
                                    </p>
                                </div>
                            </div>
                            <div className="horizontal-divider"></div>
                            {/* <div className="homework-header">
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
                                            onBatchDownload={() => 
                                            onBatchRating={() => 
                                        />
                                    )}
                                </div> 
                            </div>*/}
                            <div className="grading-body-list-items">
                                {GradingStudentList.filter((studentItem) => studentItem.isCorrected === isCorrected).map((studentItem, index) => (
                                    <div className={`grading-body-list-item ${activeStudent === index ? "active" : ""}`} key={index} onClick={() => setActiveStudent(index)}>
                                        <div className="grading-body-list-item-header">
                                            <img className="profile" src={studentItem.student_profile} alt="profile" />
                                            <div className="profile-info">
                                                <h1>{studentItem.student_name}</h1>
                                                <p style={{ textAlign: 'left' }}>{studentItem.student_email}</p>
                                            </div>
                                            <div className="spacer"></div>
                                            <p style={{ backgroundColor: studentItem.isSubmitted ? "#48BB78" : "#F56565" }}>{studentItem.isSubmitted ? "Submitted" : "Not Submitted"}</p>
                                        </div>
                                        <div className="grading-body-list-item-meta">
                                            <span>Submit time: {studentItem.submitTime}</span>
                                            <span className="meta-spacer" />
                                            <span>Score: {studentItem.score}</span>
                                        </div>

                                    </div>
                                ))
                                }
                            </div>

                        </div>
                        <div className="grading-body-content">
                            <div className="grading-body-content-header">
                                {GradingStudentList.length > 0 && GradingStudentList[activeStudent] ? (
                                    <>
                                        <img className="profile-image" src={GradingStudentList[activeStudent].student_profile} alt="profile" />
                                        <div className="profile-info">
                                            <h1>{GradingStudentList[activeStudent].student_name}</h1>
                                            <p style={{ textAlign: 'left' }}>{GradingStudentList[activeStudent].student_email}</p>
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        <img className="profile-image" src="/icons/grading/avatar_base.png" alt="profile" />
                                        <div className="profile-info">
                                            <h1>Loading...</h1>
                                            <p style={{ textAlign: 'left' }}>Loading student data...</p>
                                        </div>
                                    </>
                                )}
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
                                    {/* <div className="star-box">
                                        <img src="/icons/grading/star.png" alt="star" />
                                    </div> */}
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
            </div>
            <div className="grading-footer-container">
                <div className="grading-footer">
                    <div className="footer-item">
                        <img className="footer-icon" src="/icons/grading/footer1.png" alt="notify" />
                        <span>Notify</span>
                    </div>
                    <div className="footer-item">
                        <img className="footer-icon" src="/icons/grading/footer4.png" alt="scoring" />
                        <span>Scoring</span>
                    </div>
                    <div className="footer-item">
                        <img className="footer-icon" src="/icons/grading/footer2.png" alt="download" />
                        <span>Download</span>
                    </div>
                    <div className="footer-item">
                        <img className="footer-icon" src="/icons/grading/footer3.png" alt="comment" />
                        <span>Comment</span>
                    </div>
                    <img src="/icons/grading/horizontal_line.png" alt="divider" />
                    <div className="grading-footer-actions" onClick={() => setIsGradingPopupOpen(true)}>
                        <img src="/icons/ai-helper-white.png" alt="ai-course" />
                        <p>Ai Course</p>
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