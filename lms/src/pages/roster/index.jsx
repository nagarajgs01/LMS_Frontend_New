import { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import GroupMenu from "../../sections/roster/menu";
import styles from"./styles.module.scss";
import {useAuth} from "../../contexts/AuthContext"
import SendMessageModal from "./sendMessageModal"; 
import axios from "axios";
import CreateGroupModal from "./createGroup";
const Roster = () => {
    const navigate = useNavigate();
    const VITE_GROUPING_API_DOMAIN = import.meta.env.VITE_GROUPING_API_DOMAIN_NAME;
    const [selectedStudentIds, setSelectedStudentIds] = useState([]);
    // const [activeTab, setActiveTab] = useState("Students");
    // const [activeView, setActiveView] = useState("List");
    const [activeIndex, setActiveIndex] = useState(null);
    const [currentPage, setCurrentPage] = useState(1);
    const [menuOpenIndex, setMenuOpenIndex] = useState(null);
    // const [isModalOpen, setIsModalOpen] = useState(false);
    const [rightMenuOpenIndex, setRightMenuOpenIndex] = useState(null);
    const [groupDropdownOpen, setGroupDropdownOpen] = useState(false);
    const {user} = useAuth();
    const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
    const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
    const userRole = user?.level;
    // const [dropdownPosition, setDropdownPosition] = useState({ top: 0, left: 0 });
    // const footerOptionRef = useRef(null);
    const params = useParams();
    const courseId = params.courseId;
    const [groupList, setGroupList] = useState([]);
    const toggleStudentSelection = (studentId) => {
        setSelectedStudentIds(prev =>
            prev.includes(studentId)
                ? prev.filter(id => id !== studentId)
                : [...prev, studentId]
        );
    };
    const [courseInfo, setCourseInfo] = useState(null);
    const [rosterStudentList, setRosterStudentList] = useState([]);
    const [initialRosterStudentList, setInitialRosterStudentList] = useState([]);
    // const rosterStudentListTemplate = [{
    //     id: 1,
    //     name: "Mia Watson",
    //     student_id:8547921,
    //     email: "mia@mercure.studio",
    //     type: "TAs",
    //     profile_image: "/icons/roster/avatar_base.png",
    //     progress: 30,
    //     progress_color: "#F56565",
    //     group: "Alpha",
    //     ai_status: "Attention",
    //     ai_status_color: "#28A745",
    // }
    // ] 
    const [isOpenModal, setIsOpenModal] = useState(false);
    useEffect(() => {
        fetchInformation();
    }, [courseId]);

    const fetchInformation = async () => {
        await fetchCourseInfo();
        const studentList = await fetchStudentList();
        const {groupInfoList, groupedStudentList} = await fetchGroupList();
        const updatedStudentList = studentList.map(student => {
            // find match by id
            const match = groupedStudentList.find(
              gs => gs.userId === student.student_id // adjust if the keys differ
            );
            
            if (match) {
              // add/overwrite groupName
              return { ...student, group: match.groupName };
            }
            return { ...student, group: "None" }; // unchanged if not in groupedStudentList
          });
          setGroupList(groupInfoList);
          setInitialRosterStudentList(updatedStudentList);
          if (activeIndex === null) {
            setRosterStudentList(updatedStudentList);
          } else {
            const activeGroupName = groupList[activeIndex].groupName;
            setRosterStudentList(updatedStudentList.filter(student => student.group === activeGroupName));
          }
          
    }

    const fetchCourseInfo = async () => {
        const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/course/selectById/${courseId}`, {
            headers: {
                "token": user.accessToken
            }
        });
        setCourseInfo(response.data.data);
    };

    const fetchGroupList = async () => {
        const groupedStudentList = [];
        const response = await axios.get(`${VITE_GROUPING_API_DOMAIN}/grouping/selectByCourse/${courseId}`, {
            headers: {
                "token": user.accessToken
            }
        });
        const groupInfoList = response.data.data;
        for (const [index, group] of groupInfoList.entries()) {
            const res = await axios.get(`${VITE_GROUPING_API_DOMAIN}/grouping/membersByGroupId/${group.id}`, {
                headers: {
                    "token": user.accessToken
                }
            });
            const studentsWithGroup = res.data.data.map(student => ({
                ...student,
                groupName: group.groupName,
            }));
            groupInfoList[index].students = studentsWithGroup.length;
            groupedStudentList.push(...studentsWithGroup);
        }
        return {groupInfoList, groupedStudentList};
    }

    const fetchStudentList = async () => {
        const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/learn/selectByCourseId/${courseId}`, {
            headers: {
                "token": user.accessToken
            }
        });
        const normalizedStudentList = response.data.data.map(student => ({
            id: student.id,
            name: student.name,
            student_id: student.id,
            email: student.email,
            type: student.level,
            profile_image: student.avatar || "/icons/default_avatar.jpg",
            progress: 0,
            progress_color: "#F56565",
            group: "",
            ai_status: "Normal",
            ai_status_color: "#28A745"
        }));
        // setRosterStudentList(normalizedStudentList);
        return normalizedStudentList;
    }

    
    const studentGroupMenuDropdown = [
        "Exit Group",
        "Invite students"
    ];
    const teacherRosterMenuDropdown =[
        // "Invite students",
        "Delete Group"
    ];

    const rightGroup = [
        // "Upgrade TAs",
        // "Cancel TAs",
        "Remove"
    ];

    useEffect(() => {
        if (!groupList[activeIndex]) {
            setRosterStudentList(initialRosterStudentList);
        }
        if (groupList[activeIndex]) {
            const activeGroupName = groupList[activeIndex].groupName;

            setRosterStudentList(
                initialRosterStudentList.filter(student => student.group === activeGroupName)
            );
        }
      }, [activeIndex]);

    const handleGroupSelect = async (groupId) => {
        console.log(selectedStudentIds);
        for (const studentId of selectedStudentIds) {
            if (initialRosterStudentList.find(student => student.id === studentId).group !== "None") {
                window.alert("Please remove students from other groups before adding them to this group.");
                setGroupDropdownOpen(false);
                return;
            }
        }

        const confirm = window.confirm("Are you sure you want to add selected students to this group?");
        if (!confirm) return;
        for (const studentId of selectedStudentIds) {
            const payload = {
                groupId: groupId,
                studentId: studentId,
                assignmentId: -1
            }
            const response = await axios.post(`${VITE_GROUPING_API_DOMAIN}/grouping/teacher/addStudent`, payload, {
                headers: {
                    "token": user.accessToken
                }
            });
        }
        // window.location.reload();
        fetchInformation();
        setGroupDropdownOpen(false);
        setSelectedStudentIds([]);
        if (groupList[activeIndex]) {
            const activeGroupName = groupList[activeIndex].groupName;

            setRosterStudentList(
                initialRosterStudentList.filter(student => student.group === activeGroupName)
            );
        }
    }

    const handleDelete = async () => {
        const confirm = window.confirm("Are you sure you want to delete students from this group?");
        if (!confirm) return;
        for (const studentId of selectedStudentIds) {
            const payload = {
                groupId: parseInt(groupList[activeIndex].id),
                studentId: parseInt(studentId),
                assignmentId: -1
            }
            const response = await axios.delete(`${VITE_GROUPING_API_DOMAIN}/grouping/teacher/deleteStudent`, {
                headers: {
                    "token": user.accessToken
                },
                data: payload
            });
        }
        fetchInformation();
        setGroupDropdownOpen(false);
        setSelectedStudentIds([]);
    }
    return (
        <div className="w-full">
            <div className="w-full flex items-center justify-between px-6 py-3">
                {/* Back Button */}
                <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(-1)}>
                    <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
                </button>
                {/* Title */}
                <div className="cursor-pointer flex items-center gap-1 text-lg font-semibold text-[rgba(45,55,72,1)]"
                    onClick={() => setActiveIndex(null)}
                >
                    {courseInfo?.name}
                    <img src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Next Button */}
                <div className="flex items-center gap-2">
                    {userRole === "TEACHER" && (
                    <button className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1"
                        onClick={() => setIsCreateGroupModalOpen(true)}
                    >
                        Create group
                        <img src="/icons/course/arrow-right-v2.png" alt="arrow-right" />
                    </button>
                    )}
                </div>
                
            </div>
            <div className={styles.horizontalDivider}></div>

        <div className={styles.rosterContainer}>
            <div className={styles.rosterContent}>
                <div className={styles.rosterHeader}>
                    <div className={styles.rosterHeaderSearch}>
                        <img src="/icons/roster/search.png" alt="search" />
                        <input type="text" placeholder="Search" />
                    </div>
                    {/* <div className={styles.listViewBox}>
                        <div className={`${styles.listView} ${activeView === "List" ? styles.active : ""}`} onClick={() => setActiveView("List")}>
                            <p>Self-grouping</p>
                        </div>
                        <div className={`${styles.listView} ${activeView === "Group" ? styles.active : ""}`} onClick={() => setActiveView("Group")}>
                            <p>Random grouping</p>
                        </div>
                    </div> */}
                </div>
                <div className={styles.rosterBody}>
                    <div className={styles.rosterBodyList}>
                        <div className={styles.rosterBodyListItems}>
                            {
                                groupList.map((classItem, index) => (
                                    <div className={styles.rosterBodyListItem}
                                    style={activeIndex === index ? { border: "1px solid #566FE8" } : {}} key={index} onClick={() => setActiveIndex(index)}>
                                        <div className="flex items-center justify-between mb-5 relative">
                                            <div className="flex items-center gap-2">
                                                <div className="w-3 h-3 bg-sky-400 rounded-full" />
                                                <span className="text-gray-800 font-medium text-lg">{classItem.groupName}</span>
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
                                                group={userRole === "TEACHER" ? teacherRosterMenuDropdown : studentGroupMenuDropdown}
                                                setMenuOpen={() => setMenuOpenIndex(null)}
                                                groupId={classItem.id}
                                            />
                                            )}

                                        </div>
                                        {/* <h1>{classItem.title}</h1> */}
                                        <div className={styles.classInfo}>
                                            <div className={styles.studentCount}>
                                                <p>{classItem.students}</p>
                                                <p className={styles.lightText}>{classItem.students === 1 ? "Student" : "Students"}</p>
                                                
                                            </div>
                                            {/* <div className={styles.studentCount}>
                                                <p>{classItem.tas}</p>
                                                <p className={styles.lightText}>TAs</p>
                                            </div> */}
                                        </div>
                                        <div className={styles.rosterBodyListItemFooter}>
                                            {/* <div className={styles.groupProfiles}>
                                                {classItem.group_profiles.map((profile, index) => (
                                                        <img src={profile} alt="profile" key={index} />
                                                ))}
                                            </div> */}
                                        </div>
                                        
                                    </div>
                                    
                                ))
                            }
                        </div>
                    </div>
                    <div className={styles.rosterBodyContent}>
                        <div className={styles.rosterBodyContentFirstRow}>
                        {userRole === "TEACHER" && (
                        <label className="inline-flex items-center cursor-pointer select-none">
                        <input
                            type="checkbox"
                            className="hidden"
                            checked={selectedStudentIds.length === rosterStudentList.length}
                            onChange={() => {
                            if (selectedStudentIds.length === rosterStudentList.length) {
                                setSelectedStudentIds([]);
                            } else {
                                setSelectedStudentIds(rosterStudentList.map(s => s.id));
                            }
                            }}
                        />
                        <div
                            className={
                            "w-6 h-6 border-2 border-[#A1ACC3] rounded-[7px] flex items-center justify-center mr-5 " +
                            (selectedStudentIds.length === rosterStudentList.length
                                ? "bg-[#566FE8] border-none" // checked: blue background, no border
                                : "") // unchecked: border, white bg
                            }
                        >
                            {selectedStudentIds.length === rosterStudentList.length && (
                            <svg
                                className="w-3 h-3 text-white"
                                fill="none"
                                stroke="currentColor"
                                // strokeWidth="5"
                                // strokeLinecap="round"
                                // strokeLinejoin="round"
                                viewBox="0 0 24 24"
                            >
                                <polyline points="20 6 9 17 4 12" />
                            </svg>
                            )}
                        </div>
                        </label>
                        )}
  

                            <div className={styles.student}>
                            <span>Name</span>
                            </div>
                            <div className={styles.stuId}> 
                            <span className="mr-5">Student ID</span>
                            </div>
                            {/* <div className={styles.progress}> 
                                Progress
                            </div> */}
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
                                    {userRole === "TEACHER" && (
                                    <label className="inline-flex items-center cursor-pointer select-none">
                                    <input
                                        type="checkbox"
                                        className="hidden"
                                        checked={selectedStudentIds.includes(item.id)}
                                        onChange={() => toggleStudentSelection(item.id)}
                                    />
                                    <div className={
                                        "w-6 h-6 border-2 border-[#A1ACC3] rounded-[7px] flex items-center justify-center mr-5 " +
                                        (selectedStudentIds.includes(item.id) ? "bg-[#566FE8] border-none" : "")
                                    }>
                                        {selectedStudentIds.includes(item.id) && (
                                        <svg
                                            className="w-3 h-3 text-white"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="5"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            viewBox="0 0 24 24"
                                        >
                                            <polyline points="20 6 9 17 4 12" />
                                        </svg>
                                        )}
                                    </div>
                                    </label>
                                    )}
                                    <div className={styles.student}>
                                        <img className="w-12 h-12 rounded-full" src={item.profile_image} alt="profile" />
                                        <div className={styles.studentInfo}>
                                            <div className={styles.studentInfoHeader}>
                                                <h1 onClick={() => console.log(item)}>{item.name}</h1>
                                                {/* {item.type !== "none" && ( */}
                                                <p
                                                    className={`inline-block ml-2 px-2 py-0 text-xs rounded-full 
                                                        ${
                                                        item.type === "TEACHER"
                                                            ? "bg-[#BFDBFE] text-[#1D4ED8]"   // Blue background + text
                                                            : "bg-[#B2DFCC] text-[#2FB88F]"   // Student (green)
                                                        }`}
                                                    >
                                                        {item.type}
                                                    </p>
                                                {/* )} */}
                                            </div>
                                            <p>{item.email}</p>
                                        </div>
                                    </div>
                                    <div className={styles.stuId}>
                                        {item.student_id}
                                    </div>
                                    {/* <div className={styles.progress}>
                                        <div className={styles.progressBar}>    
                                            <div className={styles.progressBarFill} style={{ width: `${item.progress}%`, backgroundColor: `${item.progress_color}` }} />
                                        </div>
                                    </div> */}
                                    <div className={styles.group}>
                                        {item.group || "None"}
                                    </div>
                                    <div className={styles.AIStatus}>
                                        <div style={{backgroundColor: `${item.ai_status_color}`}} className={styles.statusBox}>
                                            <img src="/icons/roster/eclipse.png" alt="eclipse" />
                                            <p>{item.ai_status}</p>
                                        </div>
                                    </div>
                                    <div className={styles.actions}>
                                        <img className="cursor-pointer" src="/icons/roster/sms-edit_color.png" alt="sms-edit" />
                                        {/* {userRole == "TEACHER" && (
                                        <img className="cursor-pointer" src="/icons/roster/more.png" alt="more" onClick={() => setRightMenuOpenIndex(index === rightMenuOpenIndex ? null : index)}/>
                                        )} */}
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
                        
                        {/* {userRole === "STUDENT" && (
                        <div className="absolute left-0 ml-10">
                            <div className="flex items-center rounded-2xl border border-[#CBD5E0] mt-5 mb-5 p-4 w-[370px]">
                               
                                <div className="relative">
                                    <img src="/icons/roster/avatar_base.png" alt="Avatar" className="w-12 h-12 rounded-full" />
                                    <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 mr-0.5 border-white rounded-full"></span>
                                </div>

                               
                                <div className="ml-4 flex-1">
                                    <div className="flex items-center space-x-2">
                                        <span className="font-normal text-gray-900">Mia Watson</span>
                                        <span className="text-xs bg-[#A8D2FF] text-[#0000FF] px-2 py-0.5 rounded-full">Instrs</span>
                                    </div>
                                    <a href="mailto:mia@mercure.studio" className="text-sm text-gray-500">
                                        mia@mercure.studio
                                    </a>
                                </div>

                         
                                <div>
                                    <img src="/icons/roster/sms-edit_color.png" alt="icon" className="w-6 h-6 text-blue-500 mr-5" />
                                </div>
                            </div>
                        </div>
                        )} */}

                    {/* <div className={styles.paginationContainer}>
                        <img className={styles.arrowLeftIcon} src="/icons/course/arrow-left.png" alt="arrow-left" />
                        {[1, 2].map(pageNumber => (
                            <span
                                key={pageNumber}
                                className={`${styles.paginationNumber} ${
                                    currentPage === pageNumber ? "bg-[#566FE8] text-white rounded-[8px]" : ""
                                }`}
                                onClick={() => setCurrentPage(pageNumber)}
                            >
                                {pageNumber}
                            </span>
                        ))}
                        
                        <img className={styles.moreIcon} src="/icons/course/more.png" alt="more" />
                        {[9, 10].map(pageNumber => (
                            <span
                                key={pageNumber}
                                className={`${styles.paginationNumber} ${
                                    currentPage === pageNumber ? "bg-[#566FE8] text-white rounded-[8px]" : ""
                                }`}
                                onClick={() => setCurrentPage(pageNumber)}
                            >
                                {pageNumber}
                            </span>
                        ))}
                        <img className={styles.arrowRightIcon} src="/icons/course/arrow-right_v2.png" alt="arrow-right" />
                    </div> */}
                    </div>
                </div>
            </div>
        </div>
        {selectedStudentIds.length > 0 && (
        <div className="fixed bottom-10 left-1/2 transform -translate-x-1/2 z-50 bg-white shadow-md rounded-xl px-3 py-2 flex items-center">
            <svg onClick={() => {
                setSelectedStudentIds([]); // Unselect all
                setGroupDropdownOpen(false); // Optional: Close dropdown if open
            }} className="cursor-pointer mr-1" width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M7.5 16.5L16.5 7.5" stroke="#2D3748" />
            <path d="M16.5 16.5L7.5 7.5" stroke="#2D3748" />
            </svg>

            <span className="text-gray-800 text-[14px] mr-10">{selectedStudentIds.length} selected</span>
            {activeIndex === null && (
                <button onClick={() => setGroupDropdownOpen(prev => !prev)}  
                        className={`flex items-center space-x-2 px-4 mr-1 py-2 rounded-lg text-gray-800 text-[14px] cursor-pointer ${
                        groupDropdownOpen ? 'bg-[#E2E8F0]' : 'hover:bg-gray-100'
                    }`}
                    >
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12.3337 13H9.66699" stroke="#2D3748" />
                    <path d="M11 14.3327V11.666" stroke="#2D3748" />
                    <path d="M8.10673 7.24732C8.04006 7.24065 7.96006 7.24065 7.88673 7.24732C6.30006 7.19398 5.04006 5.89398 5.04006 4.29398C5.0334 2.66065 6.36006 1.33398 7.9934 1.33398C9.62673 1.33398 10.9534 2.66065 10.9534 4.29398C10.9534 5.89398 9.68673 7.19398 8.10673 7.24732Z" stroke="#2D3748" />
                    <path d="M7.99336 14.5404C6.78003 14.5404 5.57336 14.2338 4.65336 13.6204C3.04003 12.5404 3.04003 10.7804 4.65336 9.70711C6.48669 8.48044 9.49336 8.48044 11.3267 9.70711" stroke="#2D3748" />
                    </svg>

                    <span>Add to Group</span>
                </button>
            )}
            {groupDropdownOpen && (
      <div className="absolute z-50 bg-white border-1 pt-[6px] pb-[6px] pl-[6px] border-[#E2E8F0] rounded-[16px] bottom-[62px] shadow-lg w-35 ml-33 max-h-60 overflow-y-auto">
        
        {groupList.map((group, index) => (
          <div
            key={index}
            onClick={() => handleGroupSelect(group.id)} // You can use index to identify group
            className="px-2 py-2 hover:bg-gray-100 cursor-pointer"
          >
            <div className="flex items-center gap-2">
                <div
                    className="w-3 h-3 rounded-full bg-[#22CCEE]"   
                />
                <span className="text-[#2D3748] text-[14px]">{group.groupName}</span>
            </div>
        </div>
        ))}
      </div>
    )}

            {/* <button onClick={() => setIsModalOpen(true)}  className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${ */}
            {/* <button className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${ isModalOpen ? "bg-[#E2E8F0]" : "hover:bg-gray-100"} 
            text-[14px] mr-1 cursor-pointer`}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M1.33301 5.66732C1.33301 3.33398 2.66634 2.33398 4.66634 2.33398H11.333C13.333 2.33398 14.6663 3.33398 14.6663 5.66732V10.334C14.6663 12.6673 13.333 13.6673 11.333 13.6673H4.66634" stroke="#2D3748" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M11.3337 6L9.24699 7.66667C8.56032 8.21333 7.43366 8.21333 6.74699 7.66667L4.66699 6" stroke="#2D3748" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M1.33301 11H5.33301" stroke="#2D3748" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M1.33301 8.33398H3.33301" stroke="#2D3748" stroke-width="1.5" stroke-miterlimit="10" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>

            <span>Send Message</span>
            </button> */}
            
            {activeIndex !== null && (
            <button className="flex items-center space-x-2 px-4 py-2 rounded-lg hover:bg-gray-100 cursor-pointer text-[14px]"
                onClick={() => handleDelete()}
            >
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 3.98763C11.78 3.76763 9.54667 3.6543 7.32 3.6543C6 3.6543 4.68 3.72096 3.36 3.8543L2 3.98763" stroke="#2D3748" />
            <path d="M5.66699 3.31398L5.81366 2.44065C5.92033 1.80732 6.00033 1.33398 7.12699 1.33398H8.87366C10.0003 1.33398 10.087 1.83398 10.187 2.44732L10.3337 3.31398" stroke="#2D3748" />
            <path d="M12.5669 6.09375L12.1336 12.8071C12.0603 13.8537 12.0003 14.6671 10.1403 14.6671H5.86026C4.00026 14.6671 3.94026 13.8537 3.86693 12.8071L3.43359 6.09375" stroke="#2D3748" />
            <path d="M6.88672 11H9.10672" stroke="#2D3748" />
            <path d="M6.33301 8.33398H9.66634" stroke="#2D3748" />
            </svg>

            <span>Delete</span>
            </button>
            )}
        </div>
        )}
        {/* <SendMessageModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} /> */}
        <CreateGroupModal open={isCreateGroupModalOpen} onClose={() => setIsCreateGroupModalOpen(false)} courseId={courseId} />
        </div>
    )
}

export default Roster;