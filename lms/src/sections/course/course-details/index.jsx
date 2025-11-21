import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import AssignmentsList from "./assignment/assignments-list";
import AssignmentDownloads from "./assignment/assignmentDownloads";
import CourseContentDownloads from "./course-contentModal/courseContentDownloads";
import CourseContentModal from "./course-contentModal";
import { useAuth } from "../../../contexts/AuthContext";
import { useParams } from 'react-router-dom';
import { useMemo } from "react";
import {
    getCourseInfo, getCourseContentInfo, handleCourseAdd, handleCourseContentUpload,
    handleContentAdd, handleCourseDetailsContentUpload, handleCourseEdit, getCourseDetails, normalizeCourseContentItems
} from "../add-content/course_CRUD_utils";
import { getAssignmentListByCourseId, getAssignmentContents } from "../add-content/assignment/assignment_CRUD_utils";
import { handleScheduleEventsAdd, getScheduleEvents, handleScheduleEventDelete } from "../add-content/schedule/schedule_CRUD_utils.jsx";
import Schedule from "./schedule/schedule2";
import QuizTakeModal from "./quiz/QuizTakeModal";

const CourseDetailsPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { courseId } = useParams();
    const [activeIndex, setActiveIndex] = useState(null);
    // const [activeCourseContentMenuIndex, setActiveCourseContentMenuIndex] = useState(null);
    // const [editingCourseContentIndex, setEditingCourseContentIndex] = useState(null); // if it is null, it means the course content is not being edited
    const [isCourseListOpen, setIsCourseListOpen] = useState(false);
    const [courseOptions, setCourseOptions] = useState([]);
    const dropdownRef = useRef(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCourseContent, setIsCourseContent] = useState(true);
    const isViewMode = true;
    const [courseInfo, setCourseInfo] = useState({
        courseCode: "ctest01",
        teacherId: "",
        instructorName: user.name,
        school: "Test Uni",
        semester: "Spring 2025",
        teacherName: user.name,
        teacherPhone: user.phone ? user.phone : "",
        teacherEmail: user.email,
        name: "",
        title: "",
        contents: []
    })
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
    // course details info (weeks)
    const [courseDetails, setCourseDetails] = useState([
        {
            name: "WEEK 1",
            description: "",
            title: "",
            contents: [],
            assignments: []
        }
    ])
    const [assignmentsList, setAssignmentsList] = useState([]);
    const [scheduleEvents, setScheduleEvents] = useState([]);

    //quiz
    const [selectedQuiz, setSelectedQuiz] = useState(null);
    const [isQuizModalOpen, setIsQuizModalOpen] = useState(false);
    const [quizItems, setQuizItems] = useState([]);
    const QUIZ_API_DOMAIN = 'https://dev.xlearnedu.com:8084/api';//modify later

    useEffect(() => {
        if (courseDetails.length > 0) {
            const combinedAssignments = courseDetails.flatMap((unit, index) =>
                (unit.assignments || []).map((assignment) => ({
                    ...assignment,
                    unitIndex: index,        // index
                }))
            );
            setAssignmentsList(combinedAssignments);
        }
    }, [courseDetails]);
    useEffect(() => {
        const fetchCourseOptions = async () => {
            const courseOptions = await axios.get(`${API_DOMAIN}/course/selectByUserId/${user.id}`, {
                headers: {
                    'token': user.accessToken,
                    // 'X-Timezone': getBrowserTimeZone(),

                }
            });
            setCourseOptions(courseOptions.data.data.map(course => { return { courseName: course.name, courseId: course.id } }));
        }
        fetchCourseOptions();
    }, []);
    const memoizedValue = useMemo(() => {
        return !isCourseContent
            ? courseDetails[activeIndex]?.assignments ?? []
            : assignmentsList;
    }, [isCourseContent, courseDetails, activeIndex, assignmentsList]);

    useEffect(() => {
        if (courseId) {
            setInitialCourseInfo(courseId);
            setInitialCourseDetails(courseId);
            setInitialScheduleEvents(courseId);
        }
    }, [courseId]);


    const setInitialCourseInfo = async (courseId) => {
        const courseInfo = await getCourseInfo(courseId, user.accessToken);
        setCourseInfo(prev => ({
            ...prev,
            courseCode: courseInfo.courseCode ?? "",
            teacherId: courseInfo.teacherId ?? "",
            school: courseInfo.school ?? "",
            semester: courseInfo.semester ?? "",
            teacherName: courseInfo.teacherName ?? "",
            teacherPhone: courseInfo.teacherPhone ?? "",
            teacherEmail: courseInfo.teacherEmail ?? "",
            name: courseInfo.name ?? "",
            title: courseInfo.title ?? "",
            units: courseInfo.courseUnitCount ?? 0
        }));
        const contents = await getCourseContentInfo(courseId, user.accessToken);
        setCourseInfo(prev => ({
            ...prev,
            contents: contents
        }));
    }
    const setInitialCourseDetails = async (courseId) => {
        // 1. default course details
        const rawCourseDetails = await getCourseDetails(courseId, user.accessToken);

        const initialized = rawCourseDetails.map(detail => ({
            id: detail.id,
            name: detail.name ?? "",
            title: detail.title ?? "",
            description: detail.description ?? "",
            contents: [],
            assignments: []
        }));

        // 2. initialize course details
        setCourseDetails(initialized);

        // 3. normalize course contents
        const normalizedContentsArray = await Promise.all(
            rawCourseDetails.map(detail =>
                normalizeCourseContentItems(detail.items ?? [], user.accessToken)
            )
        );

        // 4. apply normalized contents
        let updatedCourseDetails = initialized.map((detail, index) => ({
            ...detail,
            contents: normalizedContentsArray[index] ?? []
        }));

        // 5. get assignments list and apply to course details
        const assignmentsListResponse = await getAssignmentListByCourseId(courseId, user.accessToken);

        for (const { courseContentId, assignments = [], quizzes = [] } of assignmentsListResponse) {
            const courseDetailIndex = updatedCourseDetails.findIndex(d => d.id === courseContentId);
            if (courseDetailIndex === -1) continue;

            // hw
            const assignmentsWithNormalizedContents = await Promise.all(
                assignments.map(async (assignment) => {
                    const rawContents = await getAssignmentContents(assignment.id, user.accessToken);
                    const normalized = await normalizeCourseContentItems(rawContents, user.accessToken);

                    return {
                        id: assignment.id,
                        title: assignment.title,
                        type: assignment.criteria,
                        dueTime: assignment.due,
                        contents: normalized ?? [],
                        isQuiz: false,
                    };
                })
            );

            // quiz
            const quizzesMapped = quizzes.map((quiz) => ({
                id: quiz.id,
                title: quiz.title,
                type: "Quiz",
                dueTime: quiz.dueAt,
                contents: [],
                isQuiz: true,
                attemptsAllowed: quiz.attemptsAllowed,
                timeLimitMinutes: quiz.timeLimitMinutes,
                integrityOn: quiz.integrityOn,
                publishState: quiz.publishState,
            }));

            updatedCourseDetails[courseDetailIndex].assignments = [
                ...assignmentsWithNormalizedContents,
                ...quizzesMapped,
            ];
        }

        // 6. final update
        setCourseDetails(updatedCourseDetails);
    };


    const setInitialScheduleEvents = async (courseId) => {
        const scheduleEvents = await getScheduleEvents(courseId, courseInfo.teacherId, user.accessToken);
        setScheduleEvents(scheduleEvents);
    };
    const toggleDropdown = () => {
        setIsCourseListOpen((prev) => !prev);
    };
    const handleSelect = async (item) => {
        setIsCourseListOpen(false); // Close dropdown after selecting
        navigate(`/course/${item.courseId}`);
    };

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsCourseListOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    let content = "";
    let block = null;
    if (!isCourseContent) {
        if (courseDetails[activeIndex].contents.length > 0 && courseDetails[activeIndex].contents[0].content !== "<div><br></div>") {
            content = courseDetails[activeIndex].contents[0].content;
            block = courseDetails[activeIndex].contents[0];
        }
    } else {
        if (courseInfo.contents.length > 0 && courseInfo.contents[0].content !== "<div><br></div>") {
            content = courseInfo.contents[0].content;
            block = courseInfo.contents[0];
        }
    }
    const getEachUnitContent = (detail) => {
        let content = "";
        if (detail.contents.length > 0 && detail.contents[0].content !== "<div><br></div>") {
            content = detail.contents[0].content;
        }
        return content;
    }
    const isPlaceholderVisible = (content) => {
        return content === "" || content === "<div><br></div>";
    };
    // const textareaRef = useRef(null); // for course content
    // const courseTitleRef = useRef(null); // for course title
    const courseNameRef = useRef(null); // for course name
    const courseUnitsRef = useRef(null); // for course untis
    const courseContentRef = useRef(null); // for course content (right column)
    const courseContentModealRef = useRef(null); // for course content modal
    const assignmentsListRef = useRef(null); // for assignments list


    const handleClickCourseTitle = () => {
        setActiveIndex(null);
        setIsCourseContent(true);
    }

    useEffect(() => {
        if (courseNameRef.current) {
            courseNameRef.current.style.height = 'auto'; // Reset height
            courseNameRef.current.style.height = `${courseNameRef.current.scrollHeight}px`; // Set to scrollHeight
        }
    }, [courseInfo.name]);

    const renderBlock = (block) => {
        if (block) {
            if (block.type === "image") {
                return `<img class="max-w-full w-auto h-auto max-h-[10rem]" style="max-width: 100%; height: auto;" src="${block.src}" alt="${block.alt || ''}" />`;
            }
            return block.content;
        }
        return "";
    }

    const renderUnitContent = (content) => {
        if (content) {
            if (content.type === "image") {
                return `<img class="max-w-full w-auto h-auto max-h-[10rem]" style="max-width: 100%; height: auto;" src="${content.src}" alt="${content.alt || ''}" />`;
            }
            return content.content;
        }
        return `<div class="w-full h-full resize-none border-none bg-transparent focus:outline-none text-gray-400 placeholder-gray-400"></div>`;
    }

    const updateCourseDetail = (index, field, value) => {
        const newDetails = [...courseDetails];
        newDetails[index][field] = value;
        setCourseDetails(newDetails);
    };
    const updateCourseInfo = (field, value) => {
        const newInfo = { ...courseInfo };
        newInfo[field] = value;
        setCourseInfo(newInfo);
    };


    const handleSaveModal = (updatedDetails) => {
        if (!isCourseContent) {
            const newDetails = [...courseDetails];
            newDetails[activeIndex] = updatedDetails;
            setCourseDetails(newDetails);
        } else {
            setCourseInfo(updatedDetails);
        }
    };

    const handleQuizClick = (quiz) => {
        if (user.level !== "STUDENT") {
            navigate(`/course/${courseId}/create-quiz`, {
                state: {
                    quizId: quiz.id,
                    fromCourseDetail: true,
                },
            });
            return;
        }

        setSelectedQuiz(quiz);
        setIsQuizModalOpen(true);
    };


    return (

        <div className="w-full">
            {/* Header */}
            <div className="w-full flex items-center justify-between px-6 py-3 mb-2">
                {/* Back Button */}
                <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(`/course`)}>
                    <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
                </button>
                {/* Title */}
                <div className="relative flex items-center gap-1 text-lg font-semibold text-[rgba(45,55,72,1)]" ref={dropdownRef}>
                    <span className={`text-[1.5rem] font-[550] cursor-pointer ${courseInfo.name ? 'text-[rgba(45,55,72,1)]' : 'text-gray-400'}`} onClick={handleClickCourseTitle}>{courseInfo.name || "[CS01] Computer Programming - JavaScript and the web"}</span>
                    <img className="ml-2 cursor-pointer" src="/icons/course/arrow-down-v2.png" alt="arrow-down" onClick={toggleDropdown} />
                    {isCourseListOpen && (
                        <div className="absolute top-full mt-2 w-60 rounded-md shadow-lg bg-white ring-1 ring-black/5 z-10">
                            {courseOptions.map((item, index) => (
                                <div
                                    key={index}
                                    onClick={() => handleSelect(item)}
                                    className="cursor-pointer px-4 py-2 hover:bg-gray-100 text-primary-color"
                                >
                                    {item.courseName}
                                </div>
                            ))}
                        </div>
                    )}
                </div>


                {/* Publish Button */}
                <div className="flex items-center gap-3">

                    <button
                        className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => navigate(`/roster/${courseId}`)}
                    >
                        <span className="font-[550] text-white">Manage group</span>
                    </button>
                    {user.level !== "STUDENT" && (
                        <button
                            // disabled={true}
                            className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                            onClick={() => navigate(`/course/add-content/${courseId}`)}
                        >
                            <span className="font-[550] text-white">Edit course</span>
                        </button>
                    )}
                    {/* <button
                        disabled={true}
                        className="disabled:cursor-not-allowed bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => handlePublish()}
                    >
                        <span className=" font-[550] text-white"> {"Publish"}</span>
                    </button> */}
                </div>
            </div>
            <div className={styles.horizontalDivider}></div>
            {/* Course Units Content */}
            <div className={styles.courseUnitsContent}>
                {/* Course Units Category */}
                <div className={styles.courseUnitsCategory}>
                    <div className="relative w-full max-w-full">
                        <textarea
                            readOnly={isViewMode}
                            ref={courseNameRef}
                            value={courseInfo.name}
                            onChange={(e) => updateCourseInfo('name', e.target.value)}
                            onClick={handleClickCourseTitle}
                            placeholder="[CS01]Computer programming - JavaScript and the web"
                            className="cursor-pointer w-[95%] resize-none overflow-hidden text-2xl font-semibold text-[rgba(45,55,72,1)] placeholder:text-[rgba(160,174,192,1)] bg-transparent border-none focus:outline-none leading-snug"
                            rows={1} // dynamically grow height if needed
                        />
                        {/* <img
                            src="/icons/course/edit-2.png"
                            alt="edit-icon"
                            className="absolute right-0 top-1/2 transform -translate-y-1/2 cursor-pointer"
                        /> */}
                    </div>
                    <div className={styles.unitsSkills}>
                        <p>{courseInfo.units} {courseInfo.units === 1 ? "WEEK" : "WEEKS"}</p>
                    </div>
                    <div className={styles.horizontalDivider}></div>
                    <div className={styles.courseUnitsListContainer} ref={courseUnitsRef}>
                        {courseDetails.map((detail, index) => (
                            <div key={index} className={`${styles.courseUnitsItem} ${activeIndex === index ? styles.active : ""}`} onClick={() => {
                                setActiveIndex(index);
                                setIsCourseContent(false);
                            }}>
                                <div className={styles.courseUnitsItemHeader}>
                                    <input
                                        readOnly={isViewMode}
                                        type="text"
                                        value={detail.name}
                                        onChange={(e) => updateCourseDetail(index, 'name', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none text-[#A0AEC0] ${detail.name === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"}`}
                                        placeholder="Unit"
                                    />
                                    <div
                                        className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                        dangerouslySetInnerHTML={{ __html: renderUnitContent(detail.contents[0]) }}
                                    />
                                    {/* <input
                                        readOnly={isViewMode}
                                        type="text"
                                        value={getEachUnitContent(detail)}
                                        onChange={(e) => updateCourseDetail(index, 'description', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none ${detail.contents[0]?.content === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"} `}
                                        placeholder="Add new content"
                                    /> */}
                                </div>
                                {/* <img src="/icons/course/more.png" alt="edit-icon"  
                                     onClick={(e) => {
                                        
                                        
                                      }}/> */}
                            </div>
                        ))}
                    </div>
                </div>
                {/* Right Column */}
                <div className={styles.rightColumn}>
                    {/* Course Content */}
                    <div className={`${styles.courseContentCard}`} onClick={() => setIsModalOpen(true)} ref={courseContentRef}>
                        <h3 className={styles.courseContentTitle}>{!isCourseContent ? "Weekly Summary" : "Course Summary"}</h3>
                        <input
                            type="text"
                            value={!isCourseContent ? courseDetails[activeIndex].name : courseInfo.name}
                            onChange={(e) => {
                                if (!isCourseContent) {
                                    updateCourseDetail(activeIndex, 'name', e.target.value)
                                } else {
                                    updateCourseInfo('name', e.target.value)
                                }
                            }
                            }
                            placeholder={!isCourseContent ? "Untitled Page" : "Course Name"}
                            className={styles.untitledPageInput}
                        />
                        <div className={styles.descriptionWrapper}>
                            {isPlaceholderVisible(content) && (
                                <>
                                </>
                            )}
                            <div
                                className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                dangerouslySetInnerHTML={{ __html: renderBlock(block) }}
                            />
                        </div>
                    </div>
                    <CourseContentDownloads
                        courseDetails={
                            isCourseContent
                                ? [
                                    ...(courseInfo.contents || []),
                                    ...courseDetails.flatMap(detail => detail.contents || [])
                                ]
                                : courseDetails[activeIndex]?.contents || []
                        }
                        isCourseContent={isCourseContent}
                    />
                    {/* Weighting Groups */}
                    {/* <AssignmentGroups
                        value={assignmentGroups}
                        onChange={setAssignmentGroups}
                    /> */}
                    {/* Assignments List */}
                    <AssignmentsList
                        ref={assignmentsListRef}
                        value={memoizedValue}
                        onChange={(updatedAssignments) => {
                            if (!isCourseContent) {
                                const updated = [...courseDetails];
                                updated[activeIndex] = {
                                    ...updated[activeIndex],
                                    assignments: updatedAssignments,
                                };
                                setCourseDetails(updated);
                            } else {
                                const grouped = updatedAssignments.map((assignment, idx) => ({
                                    ...unit,
                                    assignments: courseDetails.filter((a, index) => index === assignment.unit),
                                }));
                                setCourseDetails(grouped);
                            }
                        }}
                        isViewMode={isViewMode}
                        isCourseContent={isCourseContent}
                        courseId={courseId}
                        onQuizClick={handleQuizClick}
                    />
                    <AssignmentDownloads courseDetails={isCourseContent ? courseDetails : courseDetails[activeIndex]} isCourseContent={isCourseContent} />
                    {/* <Assignments /> */}
                    {/* Schedule temporarily hidden */}
                    {/* <Schedule />  Sandeep  */}
                    {isCourseContent && (
                        <Schedule
                            events={scheduleEvents}
                        />
                    )}
                </div>
            </div>
            <CourseContentModal
                isOpen={isModalOpen}
                isViewMode={isViewMode}
                onClose={() => setIsModalOpen(false)}
                initialDetails={
                    !isCourseContent
                        ? courseDetails[activeIndex]
                        : courseInfo
                }
                onSave={handleSaveModal}
                isCourseInfo={isCourseContent}
                ref={courseContentModealRef}
            />

            {user.level === "STUDENT" && (
                <QuizTakeModal
                    isOpen={isQuizModalOpen}
                    onClose={() => setIsQuizModalOpen(false)}
                    quiz={selectedQuiz}
                    user={user}
                    onStart={(quizAttemptId) => {
                        if (!selectedQuiz) return;
                        const url = `/course/${courseId}/quiz/${selectedQuiz.id}/take?attemptId=${quizAttemptId}`;
                        window.open(url, "_blank", "noopener,noreferrer");
                    }}
                />
            )}
        </div>
    );
};

export default CourseDetailsPage;