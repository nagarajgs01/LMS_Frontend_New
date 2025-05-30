import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import GroupMenu from "../../sections/roster/menu";
import styles from"./styles.module.scss";

const Roster = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState("Students");
    const [activeView, setActiveView] = useState("List");
    const [activeClass, setActiveClass] = useState(0);
    const [currentPage, setCurrentPage] = useState(1);
    const [menuOpenIndex, setMenuOpenIndex] = useState(null);
    const [rightMenuOpenIndex, setRightMenuOpenIndex] = useState(null);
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
    const group = [
        "Exit Group",
        "Invite students"
    ];
    const rightGroup = [
        "Upgrade TAs",
        "Cancel TAs",
        "Remove"
    ];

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
                <button className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1"
                    onClick={() => navigate("/roster/create")}
                >
                    Create group
                    <img src="/icons/course/arrow-right-v2.png" alt="arrow-right" />
                </button>
            </div>
            <div className={styles.horizontalDivider}></div>

        <div className={styles.rosterContainer}>
            <div className={styles.rosterContent}>
                <div className={styles.rosterHeader}>
                    <div className={styles.rosterHeaderSearch}>
                        <img src="/icons/roster/search.png" alt="search" />
                        <input type="text" placeholder="Search" />
                    </div>
                    <div className={styles.listViewBox}>
                        <div className={`${styles.listView} ${activeView === "List" ? styles.active : ""}`} onClick={() => setActiveView("List")}>
                            <p>Self-grouping</p>
                        </div>
                        <div className={`${styles.listView} ${activeView === "Group" ? styles.active : ""}`} onClick={() => setActiveView("Group")}>
                            <p>Random grouping</p>
                        </div>
                    </div>
                </div>
                <div className={styles.rosterBody}>
                    <div className={styles.rosterBodyList}>
                        <div className={styles.rosterBodyListItems}>
                            {
                                rosterClassList.map((classItem, index) => (
                                    <div className={`${styles.rosterBodyListItem} ${activeClass === index ? "active" : ""}`} key={index} onClick={() => setActiveClass(index)}>
                                        <div className="flex items-center justify-between mb-5 relative">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-sky-400 rounded-full" />
                                                <span className="text-gray-800 font-medium text-lg">Alpha</span>
                                            </div>
                                            {/* ⋯ Button */}
                                            <div
                                                className="text-gray-400 text-xl font-bold cursor-pointer"
                                                onClick={(e) => {
                                                e.stopPropagation(); // prevent triggering card click
                                                setMenuOpenIndex(index === menuOpenIndex ? null : index); // toggle
                                                }}
                                            >
                                                ⋯
                                            </div>
                                            {/* GroupMenu shown only for the selected index */}
                                            {menuOpenIndex === index && (
                                                <GroupMenu
                                                group={group}
                                                setMenuOpen={() => setMenuOpenIndex(null)}
                                                />
                                            )}
                                        </div>
                                        {/* <h1>{classItem.title}</h1> */}
                                        <div className={styles.classInfo}>
                                            <div className={styles.studentCount}>
                                                <p>{classItem.students}</p>
                                                <p className={styles.lightText}>Students</p>
                                            </div>
                                            <div className={styles.studentCount}>
                                                <p>{classItem.tas}</p>
                                                <p className={styles.lightText}>TAs</p>
                                            </div>
                                        </div>
                                        <div className={styles.rosterBodyListItemFooter}>
                                            <div className={styles.groupProfiles}>
                                                {classItem.group_profiles.map((profile, index) => (
                                                        <img src={profile} alt="profile" key={index} />
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                ))
                            }
                        </div>
                    </div>
                    <div className={styles.rosterBodyContent}>
                        <div className={styles.rosterBodyContentFirstRow}>
                            <div className={styles.student}>
                                Student
                            </div>
                            <div className={styles.progress}> 
                                Progress
                            </div>
                            <div className={styles.group}>
                                Group
                            </div>
                            <div className={styles.AIStatus}>
                                AI Status
                                <img src="/icons/roster/arrow-down_bold.png" alt="arrow-down" />
                            </div>
                            <div className={styles.actions}/>
                        </div>
                        <div className={styles.rosterBodyContentRows}>
                            {rosterStudentList.map((item, index) => (
                                <div className={styles.rosterBodyContentRowItem} key={index}>
                                    <div className={styles.student}>
                                        <img className={styles.profileImage} src={item.profile_image} alt="profile" />
                                        <div className={styles.studentInfo}>
                                            <div className={styles.studentInfoHeader}>
                                                <h1>{item.name}</h1>
                                                {item.type !== "none" && <p className={item.type}>{item.type}</p>}
                                            </div>
                                            <p>{item.email}</p>
                                        </div>
                                    </div>
                                    <div className={styles.progress}>
                                        <div className={styles.progressBar}>    
                                            <div className={styles.progressBarFill} style={{ width: `${item.progress}%`, backgroundColor: `${item.progress_color}` }} />
                                        </div>
                                    </div>
                                    <div className={styles.group}>
                                        Alpha
                                    </div>
                                    <div className={styles.AIStatus}>
                                        <div style={{backgroundColor: `${item.ai_status_color}`}} className={styles.statusBox}>
                                            <img src="/icons/roster/eclipse.png" alt="eclipse" />
                                            <p>{item.ai_status}</p>
                                        </div>
                                    </div>
                                    <div className={styles.actions}>
                                        <img className="cursor-pointer" src="/icons/roster/sms-edit_color.png" alt="sms-edit" />
                                        <img className="cursor-pointer" src="/icons/roster/more.png" alt="more" onClick={() => setRightMenuOpenIndex(index === rightMenuOpenIndex ? null : index)}/>
                                    </div>
                                    {rightMenuOpenIndex === index && (
                                        <GroupMenu
                                        group={rightGroup}
                                        setMenuOpen={() => setRightMenuOpenIndex(null)}
                                        />
                                    )}
                                </div>
                            ))}
                        </div>
                    <div className={styles.paginationContainer}>
                        <img className={styles.arrowLeftIcon} src="icons/course/arrow-left.png" alt="arrow-left" />
                        <span className={`${styles.paginationNumber} ${currentPage === 1 ? "active" : ""}`} onClick={() => setCurrentPage(1)}>1</span>
                        <span className={`${styles.paginationNumber} ${currentPage === 2 ? "active" : ""}`} onClick={() => setCurrentPage(2)}>2</span>
                        <img className={styles.moreIcon} src="icons/course/more.png" alt="more" />
                        <span className={`${styles.paginationNumber} ${currentPage === 9 ? "active" : ""}`} onClick={() => setCurrentPage(9)}>9</span>
                        <span className={`${styles.paginationNumber} ${currentPage === 10 ? "active" : ""}`} onClick={() => setCurrentPage(10)}>10</span>
                        <img className={styles.arrowRightIcon} src="icons/course/arrow-right_v2.png" alt="arrow-right" />
                    </div>
                    </div>
                </div>
            </div>
        </div>
        </div>
    )
}

export default Roster;