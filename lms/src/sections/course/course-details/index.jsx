import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
import { useState, useRef, useEffect, useCallback } from "react";
import AssignmentsList from "./assignment/assignments-list";
import AssignmentDownloads from "./assignment/assignmentDownloads";
import CourseContentDownloads from "./course-contentModal/courseContentDownloads";
import CourseContentModal from "./course-contentModal";
import { useAuth } from "../../../contexts/AuthContext";
import { useParams } from 'react-router-dom';
import { useMemo } from "react";
import { getCourseInfo, getCourseContentInfo, getCourseDetails, normalizeCourseContentItems } from "../add-content/course_CRUD_utils";
import { getAssignmentListByCourseId, getAssignmentContents } from "../add-content/assignment/assignment_CRUD_utils";
import { getScheduleEvents } from "../add-content/schedule/schedule_CRUD_utils.jsx";
import Schedule from "./schedule/schedule2";
import { courseCache, courseDetailsCache } from "../../../utils/smartCache";
const CourseDetailsPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { courseId } = useParams();
    const [activeIndex, setActiveIndex] = useState(null);
    // const [activeCourseContentMenuIndex, setActiveCourseContentMenuIndex] = useState(null);
    // const [editingCourseContentIndex, setEditingCourseContentIndex] = useState(null); // if it is null, it means the course content is not being edited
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

    const memoizedValue = useMemo(() => {
        return !isCourseContent
          ? courseDetails[activeIndex]?.assignments ?? []
          : assignmentsList;
      }, [isCourseContent, courseDetails, activeIndex, assignmentsList]);

    // Add loading state for better UX
    const [loading, setLoading] = useState(true);

    const loadAllCourseData = useCallback(async (courseId) => {
        setLoading(true);

        try {
            // Parallel execution of all API calls
            const [courseInfoResult, courseDetailsResult, scheduleEventsResult] = await Promise.allSettled([
                setInitialCourseInfo(courseId),
                setInitialCourseDetails(courseId),
                setInitialScheduleEvents(courseId)
            ]);

            // Handle individual results
            if (courseInfoResult.status === 'rejected') {
                console.error('Failed to load course info:', courseInfoResult.reason);
            }
            if (courseDetailsResult.status === 'rejected') {
                console.error('Failed to load course details:', courseDetailsResult.reason);
            }
            if (scheduleEventsResult.status === 'rejected') {
                console.error('Failed to load schedule events:', scheduleEventsResult.reason);
            }
        } catch (error) {
            console.error('Error loading course data:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (courseId) {
            // Parallel loading of all course data
            loadAllCourseData(courseId);
        }
    }, [courseId, loadAllCourseData]);

    const setInitialCourseInfo = async (courseId) => {
        try {
            // Check cache first
            const cachedInfo = courseCache.get(courseId);
            if (cachedInfo) {
                console.log('📋 Using cached course info');
                setCourseInfo(prev => ({ ...prev, ...cachedInfo }));
                return;
            }

            // Parallel loading of course info and content
            const [courseInfo, contents] = await Promise.all([
                getCourseInfo(courseId, user.accessToken),
                getCourseContentInfo(courseId, user.accessToken)
            ]);

            const courseData = {
                courseCode: courseInfo.courseCode ?? "",
                teacherId: courseInfo.teacherId ?? "",
                school: courseInfo.school ?? "",
                semester: courseInfo.semester ?? "",
                teacherName: courseInfo.teacherName ?? "",
                teacherPhone: courseInfo.teacherPhone ?? "",
                teacherEmail: courseInfo.teacherEmail ?? "",
                name: courseInfo.name ?? "",
                title: courseInfo.title ?? "",
                units: courseInfo.courseUnitCount ?? 0,
                contents: contents
            };

            setCourseInfo(prev => ({ ...prev, ...courseData }));

            // Cache the result for 10 minutes
            courseCache.set(courseId, courseData, 10 * 60 * 1000);

        } catch (error) {
            console.error('Error loading course info:', error);
        }
    }
    const setInitialCourseDetails = async (courseId) => {
        try {
            // Check cache first
            const cachedDetails = courseDetailsCache.get(courseId);
            if (cachedDetails) {
                console.log('📋 Using cached course details');
                setCourseDetails(cachedDetails);
                return;
            }

            // 1. Parallel loading of course details and assignments
            const [rawCourseDetails, assignmentsListResponse] = await Promise.all([
                getCourseDetails(courseId, user.accessToken),
                getAssignmentListByCourseId(courseId, user.accessToken)
            ]);

            const initialized = rawCourseDetails.map(detail => ({
              id: detail.id,
              name: detail.name ?? "",
              title: detail.title ?? "",
              description: detail.description ?? "",
              contents: [],
              assignments: []
            }));

            // 2. Initialize course details early for immediate UI update
            setCourseDetails(initialized);

            // 3. Parallel processing of contents and assignments
            const [normalizedContentsArray, processedAssignments] = await Promise.all([
                // Process course contents in parallel
                Promise.all(
                    rawCourseDetails.map(detail =>
                        normalizeCourseContentItems(detail.items ?? [], user.accessToken)
                    )
                ),
                // Process assignments in parallel
                processAssignmentsInParallel(assignmentsListResponse, user.accessToken)
            ]);

            // 4. Combine contents with course details
            let updatedCourseDetails = initialized.map((detail, index) => ({
              ...detail,
              contents: normalizedContentsArray[index] ?? []
            }));

            // 5. Apply assignments to respective course details
            processedAssignments.forEach(({ courseContentId, assignments }) => {
                const courseDetailIndex = updatedCourseDetails.findIndex(d => d.id === courseContentId);
                if (courseDetailIndex !== -1) {
                    updatedCourseDetails[courseDetailIndex].assignments = assignments;
                }
            });

            // 6. Final update
            setCourseDetails(updatedCourseDetails);

            // Cache the result for 8 minutes (slightly shorter to ensure freshness)
            courseDetailsCache.set(courseId, updatedCourseDetails, 8 * 60 * 1000);

        } catch (error) {
            console.error('Error loading course details:', error);
        }
    };

    // Helper function to process assignments in parallel
    const processAssignmentsInParallel = async (assignmentsListResponse, accessToken) => {
        const assignmentPromises = assignmentsListResponse.map(async ({ courseContentId, assignments }) => {
            const assignmentsWithNormalizedContents = await Promise.all(
                assignments.map(async (assignment) => {
                    try {
                        const [rawContents] = await Promise.all([
                            getAssignmentContents(assignment.id, accessToken)
                        ]);
                        const normalized = await normalizeCourseContentItems(rawContents, accessToken);
                        return {
                            id: assignment.id,
                            title: assignment.title,
                            type: assignment.criteria,
                            dueTime: assignment.due,
                            contents: normalized ?? []
                        };
                    } catch (error) {
                        console.error(`Error processing assignment ${assignment.id}:`, error);
                        return {
                            id: assignment.id,
                            title: assignment.title,
                            type: assignment.criteria,
                            dueTime: assignment.due,
                            contents: []
                        };
                    }
                })
            );
            return { courseContentId, assignments: assignmentsWithNormalizedContents };
        });

        return Promise.all(assignmentPromises);
    };

    const setInitialScheduleEvents = async (courseId) => {
        try {
            const scheduleEvents = await getScheduleEvents(courseId, courseInfo.teacherId || user.id, user.accessToken);
            setScheduleEvents(scheduleEvents);
        } catch (error) {
            console.error('Error loading schedule events:', error);
            setScheduleEvents([]);
        }
    };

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

    // Loading skeleton component
    const CourseDetailsSkeleton = () => (
        <div className="w-full animate-pulse">
            {/* Header Skeleton */}
            <div className="w-full flex items-center justify-between px-6 py-3 mb-2">
                <div className="w-6 h-6 bg-gray-300 rounded"></div>
                <div className="w-48 h-6 bg-gray-300 rounded"></div>
                <div className="w-24 h-8 bg-gray-300 rounded"></div>
            </div>

            <div className="h-px bg-gray-200 mb-4"></div>

            {/* Content Skeleton */}
            <div className="flex gap-6 px-6">
                {/* Left Column */}
                <div className="flex-1 space-y-4">
                    <div className="w-3/4 h-8 bg-gray-300 rounded"></div>
                    <div className="w-1/4 h-4 bg-gray-300 rounded"></div>

                    {/* Units List */}
                    <div className="space-y-3">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="border rounded-lg p-4">
                                <div className="w-20 h-4 bg-gray-300 rounded mb-2"></div>
                                <div className="w-full h-4 bg-gray-300 rounded"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column */}
                <div className="w-96 space-y-4">
                    <div className="border rounded-lg p-4">
                        <div className="w-32 h-6 bg-gray-300 rounded mb-4"></div>
                        <div className="w-full h-32 bg-gray-300 rounded"></div>
                    </div>

                    <div className="border rounded-lg p-4">
                        <div className="w-24 h-6 bg-gray-300 rounded mb-4"></div>
                        <div className="w-full h-24 bg-gray-300 rounded"></div>
                    </div>
                </div>
            </div>
        </div>
    );

    // Show loading skeleton while data is loading
    if (loading) {
        return <CourseDetailsSkeleton />;
    }

    return (

        <div className="w-full">
            {/* Header */}
            <div className="w-full flex items-center justify-between px-6 py-3 mb-2">
                {/* Back Button */}
                <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(`/course`)}>
                    <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
                </button>
                {/* Title */}
                <div className="flex items-center gap-1 text-lg font-semibold text-[rgba(45,55,72,1)]">
                    <span className={`text-[1.5rem] font-[550] cursor-pointer ${courseInfo.name ? 'text-[rgba(45,55,72,1)]' : 'text-gray-400'}`} onClick={handleClickCourseTitle}>{courseInfo.name || "[CS01] Computer Programming - JavaScript and the web"}</span>
                    <img className="ml-2" src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Publish Button */}
                <div className="flex items-center gap-3">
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
                    {/* Assignments List */ }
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
                                const grouped = updatedAssignments.map((assignment, _idx) => ({
                                    ...assignment,
                                    assignments: courseDetails.filter((_a, index) => index === assignment.unitIndex),
                                  }));
                                setCourseDetails(grouped);
                            }
                          }}
                        isViewMode={isViewMode}
                        isCourseContent={isCourseContent}
                        courseId={courseId}
                    />
                    <AssignmentDownloads courseDetails={isCourseContent ? courseDetails : courseDetails[activeIndex]} isCourseContent={isCourseContent}/>
                    {/* <Assignments /> */}
                    {/* Schedule temporarily hidden */}
                    {/* <Schedule />  Sandeep  */ }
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

        </div>
    )
}

export default CourseDetailsPage;