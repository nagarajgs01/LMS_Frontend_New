import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Roster.scss";

const Roster = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("Students");
    const [activeView, setActiveView] = useState("List");
    const [activeClass, setActiveClass] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const rosterClassTemplate = {
            id: 1,
            title: "[CS01]Computer Science",
            students: 45,
            tas: 2,
            instructor_profile: "/icons/roster/avatar_base.png",
            instructor_name: "Sylvia Reyes",
            instructor_role: "Instructor",
            group_profiles: [
                "/icons/roster/avatar_base_0.png",
                "/icons/roster/avatar_base_1.png",
                "/icons/roster/avatar_base_2.png",
                "/icons/roster/avatar_base_3.png",
                "/icons/roster/avatar_base_4.png",
                "/icons/roster/avatar_base_5.png",
            ]
    }
    const rosterClassList = Array(4).fill(null).map(() => ({...rosterClassTemplate}));

    const rosterStudentList = [{
            id: 1,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "Instrs",
            profile_image: "/icons/roster/avatar_base.png",
            progress: 30,
            progress_color: "#F56565",
            group: "Alpha",
            ai_status: "Attention",
            ai_status_color: "#F56565",

        }, 
        {
            id: 2,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "TAs",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 80,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        }, 
        {
            id: 3,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "none",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 70,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        },
        {
            id: 4,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "none",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 70,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        },
        {
            id: 5,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "none",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 70,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        },
        {
            id: 6,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "none",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 70,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        },
        {
            id: 7,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "none",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 70,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        },
        {
            id: 8,
            name: "Mia Watson",
            email: "mia@mercure.studio",
            type: "none",
            profile_image: "/icons/roster/avatar_base_without_circle.png",
            progress: 70,
            progress_color: "#566FE8",
            group: "Alpha",
            ai_status: "Normal",
            ai_status_color: "#48BB78",
        }
    ]

    return (
        <div className="w-full">
            <div className="w-full flex items-center justify-between px-6 py-3">
                {/* Back Button */}
                <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(-1)}>
                    <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
                </button>
                {/* Title */}
                <div className="flex items-center gap-1 text-lg font-semibold text-[rgba(45,55,72,1)]">
                    [CS01]Computer programming - Roster
                    <img src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Next Button */}
                <button className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1">
                    Create group
                    <img src="/icons/course/arrow-right-v2.png" alt="arrow-right" />
                </button>
            </div>
            <div className="horizontal-divider"></div>

        <div className="roster-container">
            <div className="roster-content">
                <div className="roster-header">
                    <h1>Roster</h1>
                    <div className="roster-header-search">
                        <img src="/icons/roster/search.png" alt="search" />
                        <input type="text" placeholder="Search" />
                    </div>
                </div>
                <div className="roster-body">
                    <div className="roster-body-list">
                        <div className="roster-body-list-header">
                            <h1>Course</h1>
                            <img src="/icons/roster/arrow-down.png" alt="arrow-down" />
                        </div>
                        <div className="horizontal-divider"></div>
                        <div className="roster-body-list-items">
                            {
                                rosterClassList.map((classItem, index) => (
                                    <div className={`roster-body-list-item ${activeClass === index ? "active" : ""}`} key={index} onClick={() => setActiveClass(index)}>
                                        <div className="roster-body-list-item-header">
                                            <img className="profile" src={classItem.instructor_profile} alt="profile" />
                                            <div className="profile-info">
                                                <h1>{classItem.instructor_name}</h1>
                                                <p>{classItem.instructor_role}</p>
                                            </div>
                                            <div className="spacer"></div>
                                            <div className="group-profiles">
                                                {classItem.group_profiles.map((profile, index) => (
                                                    <img src={profile} alt="profile" key={index} />
                                                ))}
                                            </div>
                                        </div>
                                        <h1>{classItem.title}</h1>
                                        <div className="class-info">
                                            <div className="student-count">
                                                <p>{classItem.students}</p>
                                                <p className="light-text">Students</p>
                                            </div>
                                            <div className="student-count">
                                                <p>{classItem.tas}</p>
                                                <p className="light-text">TAs</p>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                    <div className="roster-body-content">
                        <div className="roster-body-content-header">
                            <h1 className={activeTab === "Students" ? "active" : ""} onClick={() => setActiveTab("Students")}>Students</h1>
                            <h1 className={activeTab === "Instructors" ? "active" : ""} onClick={() => setActiveTab("Instructors")}>Instructors</h1>
                            <h1 className={activeTab === "TAs" ? "active" : ""} onClick={() => setActiveTab("TAs")}>TAs</h1>
                            <div className="spacer"></div>
                            <div className="sort-box">
                                <img src="/icons/roster/sort.png" alt="sort" />
                            </div>
                            <div className="list-view-box">
                                <div className={`list-view ${activeView === "List" ? "active" : ""}`} onClick={() => setActiveView("List")}>
                                    <img src="/icons/roster/profile.png" alt="list-view" />
                                    <p>List</p>
                                </div>
                                <div className={`list-view ${activeView === "Group" ? "active" : ""}`} onClick={() => setActiveView("Group")}>
                                    <img src="/icons/roster/profile2.png" alt="group-view" />
                                    <p>Group</p>
                                </div>
                            </div>
                        </div>
                        <div className="horizontal-divider"></div>
                        <div className="roster-body-content-first-row">
                            <div className="student">
                                Student
                            </div>
                            <div className="progress"> 
                                Progress
                            </div>
                            <div className="group">
                                Group
                            </div>
                            <div className="AI-status">
                                AI Status
                                <img src="/icons/roster/arrow-down_bold.png" alt="arrow-down" />
                            </div>
                            <div className="actions"/>
                        </div>
                        <div className="roster-body-content-rows">
                            {rosterStudentList.map((item, index) => (
                                <div className="roster-body-content-row-item" key={index}>
                                    <div className="student">
                                        <img className="profile-image" src={item.profile_image} alt="profile" />
                                        <div className="student-info">
                                            <div className="student-info-header">
                                                <h1>{item.name}</h1>
                                                {item.type !== "none" && <p className={item.type}>{item.type}</p>}
                                            </div>
                                            <p>{item.email}</p>
                                        </div>
                                    </div>
                                    <div className="progress">
                                        <div className="progress-bar">    
                                            <div className="progress-bar-fill" style={{ width: `${item.progress}%`, backgroundColor: `${item.progress_color}` }} />
                                        </div>
                                    </div>
                                    <div className="group">
                                        Alpha
                                    </div>
                                    <div className="AI-status">
                                        <div style={{backgroundColor: `${item.ai_status_color}`}} className="status-box">
                                            <img src="/icons/roster/eclipse.png" alt="eclipse" />
                                            <p>{item.ai_status}</p>
                                        </div>
                                    </div>
                                    <div className="actions">
                                        <img className="cursor-pointer" src="/icons/roster/sms-edit_color.png" alt="sms-edit" />
                                        <img className="cursor-pointer" src="/icons/roster/more.png" alt="more" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    <div className="pagination-container">
                        <img className="arrow-left-icon" src="icons/course/arrow-left.png" alt="arrow-left" />
                        <span className={`pagination-number ${currentPage === 1 ? "active" : ""}`} onClick={() => setCurrentPage(1)}>1</span>
                        <span className={`pagination-number ${currentPage === 2 ? "active" : ""}`} onClick={() => setCurrentPage(2)}>2</span>
                        <img className="more-icon" src="icons/course/more.png" alt="more" />
                        <span className={`pagination-number ${currentPage === 9 ? "active" : ""}`} onClick={() => setCurrentPage(9)}>9</span>
                        <span className={`pagination-number ${currentPage === 10 ? "active" : ""}`} onClick={() => setCurrentPage(10)}>10</span>
                        <img className="arrow-right-icon" src="icons/course/arrow-right_v2.png" alt="arrow-right" />
                    </div>
                    </div>
                </div>
            </div>
            <div className="roster-ai-assistant">
                <div className="roster-ai-assistant-header">
                    <img src="/icons/course/AI_blue.png" alt="AI-icon" />
                    <p>AI Course</p>
                    <div className="spacer" />
                    <img className="cursor-pointer" src="/icons/course/rotate-right.png" alt="arrow-right" />
                    <img className="cursor-pointer" src="/icons/course/setting-4.png" alt="setting" />
                </div>
                <div className="roster-ai-assistant-suggestions">
                    <h1>Course View</h1>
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
                <div className="roster-ai-assistant-suggestions">
                    <h1>Student Testing</h1>
                    <div className="suggestion-box">
                        <p>Generate teaching reports</p>
                        <img src="/icons/roster/suggestion.png" alt="suggestion" />
                    </div>
                    <div className="suggestion-box">
                        <p>Detect learning bottlenecks</p>
                        <img src="/icons/roster/suggestion.png" alt="suggestion" />
                    </div>
                    <div className="suggestion-box">
                        <p>Resource recommendation engine</p>
                        <img src="/icons/roster/suggestion.png" alt="suggestion" />
                    </div>
                </div>
                <div className="spacer" />
                <div className="roster-ai-assistant-footer">
                    <div className="continue-box">
                        <p>Continue chatting</p>
                        <img src="/icons/course/summary.png" alt="summarize" />
                    </div>
                    <div className="spacer" />
                    <img className="cursor-pointer" src="/icons/course/archive-add.png" alt="archive-add" />
                    <img className="cursor-pointer" src="/icons/course/copy.png" alt="copy" />
                </div>
            </div>
            <div className="roster-footer-container">
                <div className="roster-footer">
                    <div className="roster-footer-actions">
                        <img src="/icons/course/ai_course.png" alt="ai-course" />  
                        <p>AI Course</p>
                    </div>
                    <img className="footer-icon" src="/icons/roster/footer-icon1.png" alt="roster-footer1" />
                    <img className="footer-icon" src="/icons/roster/footer-icon2.png" alt="roster-footer2" />
                    <img className="footer-icon" src="/icons/roster/footer-icon3.png" alt="roster-footer3" />
                    <img className="footer-icon" src="/icons/roster/footer-icon4.png" alt="course-footer4" />
                </div>
            </div>
        </div>
        </div>
    )
}

export default Roster;