import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
import { useState, useRef, useEffect, useMemo } from "react";
// import AssignmentGroups from "./assignment/assignment-groups";
import AssignmentsList from "./assignment/assignments-list";
import CourseContentModal from "./course-contentModal";
import { useAuth } from "../../../contexts/AuthContext";
import { useParams } from 'react-router-dom';
import {
    getCourseInfo,
    getCourseContentInfo,
    handleCourseAdd,
    handleCourseContentUpload,
    handleCourseContentDelete,
    handleCourseInfoContentDelete,
    handleInstructorAdd,
    handleContentAdd,
    handleCourseDetailsContentUpload,
    handleCourseEdit,
    getCourseDetails,
    normalizeCourseContentItems,
    handleAssignmentDelete,
    handleCourseContentUpdate,
} from "./course_CRUD_utils";

import { getAssignmentListByCourseId, getAssignmentContents, handleAssignmentsDelete, handleAssignmentsPerWeekAdd } from "./assignment/assignment_CRUD_utils";
import { handleScheduleEventsAdd, getScheduleEvents, handleScheduleEventDelete } from "./schedule/schedule_CRUD_utils.jsx";
/*import Assignments from "./assignments";*/
import Schedule from "./schedule/schedule2";
import { fetchCoursePageBundle } from "./course_CRUD_utils";
import { parseLocation } from "./schedule/schedule_CRUD_utils";


const AddContent = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { courseId } = useParams();
    const isEdit = !!courseId;
    const [activeIndex, setActiveIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCourseContent, setIsCourseContent] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const placeholderCourseName = "[Course Code] Course Name"

    const [initialCourseInfoContents, setInitialCourseInfoContents] = useState([]);
    const [initialCourseContents, setInitialCourseContents] = useState([]);
    const [initialScheduleInfoEvents, setInitialScheduleInfoEvents] = useState([]);

    const [scheduleEvents, setScheduleEvents] = useState([]);


    const [courseFiles, setCourseFiles] = useState([]);
    const [assignmentFiles, setAssignmentFiles] = useState([]);

    //Helps to create filter and searchbar (RAJ)
    const [criteriaFilter, setCriteriaFilter] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");

    //Used to add show more/less button
    const [showAllAssignments, setShowAllAssignments] = useState(false);
    const INITIAL_ASSIGNMENT_COUNT = 4;

    //END (RAJ)


    const [courseInfo, setCourseInfo] = useState({
        courseCode: "ctest01",
        teacherId: user.id,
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

    const [courseDetails, setCourseDetails] = useState([
        {
            name: "WEEK 1",
            description: "",
            title: "",
            contents: [],
            assignments: [],
            status: "N"
        }
    ])
    const [assignmentsList, setAssignmentsList] = useState([]);


    useEffect(() => {
        if (courseDetails.length > 0) {
            const combinedAssignments = courseDetails.flatMap((unit, index) =>
                (unit.assignments || []).map((assignment) => ({
                    ...assignment,
                    unitIndex: index,
                }))
            );
            setAssignmentsList(combinedAssignments);
        }
    }, [courseDetails]);

    const memoizedValue = useMemo(() => {
        if (!isCourseContent) {
            const week = courseDetails[activeIndex];
            const weekAssignments = week?.assignments ?? [];
            return weekAssignments.filter(a => a.status !== "D");
        }
        return (assignmentsList ?? []).filter(a => a.status !== "D");
    }, [isCourseContent, courseDetails, activeIndex, assignmentsList]);

    //Added by RAJ
    const criteriaOptions = useMemo(() => {
        const list = memoizedValue || [];
        const set = new Set();

        list.forEach((a) => {
            if (!a) return;
            if (a.criteria) set.add(a.criteria);
            else if (a.type) set.add(a.type);
        });

        return Array.from(set);
    }, [memoizedValue]);

    const filteredAssignments = useMemo(() => {
        const list = memoizedValue || [];
        const search = searchTerm.trim().toLowerCase();

        return list.filter((a) => {
            if (!a) return false;

            const crit = a.criteria || a.type || "";
            const title = (a.title || "").toLowerCase();

            const matchCriteria =
                criteriaFilter === "ALL" ||
                !criteriaFilter ||
                crit === criteriaFilter;

            const matchSearch =
                !search || title.includes(search);

            return matchCriteria && matchSearch;
        });
    }, [memoizedValue, criteriaFilter, searchTerm]);

    const displayedAssignments = useMemo(() => {
        if (!filteredAssignments) return [];
        return showAllAssignments
            ? filteredAssignments
            : filteredAssignments.slice(0, INITIAL_ASSIGNMENT_COUNT);
    }, [filteredAssignments, showAllAssignments]);


    //Added by RAJ

    const timeSlots = ['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'];
    const days = ['Mon, 2 June', 'Tue, 3 June', 'Wed, 4 June', 'Thu, 5 June', 'Fri, 6 June'];

    const handleAddEvent = ({ dayIdx, startIdx, endIdx, dateStart, dateEnd, building, classRoom }) => {
        const newEvt = {
            id: Date.now(),
            dayIdx,
            slotIdx: startIdx,
            duration: endIdx - startIdx,
            dateStart,
            dateEnd,
            building,
            classRoom,
        }

        setScheduleEvents(prev => [...prev, newEvt]);
    };

    const handleEditEvent = (e) => {
        const editedEvt = {
            ...e,
            slotIdx: e.startIdx,
            duration: e.endIdx - e.startIdx,
        }
        setScheduleEvents(prev => prev.map(evt => evt.id === e.id ? editedEvt : evt));
    };

    const handleDeleteEvent = (e) => {
        setScheduleEvents(prev => prev.filter(evt => evt.id !== e.id));
    };

    useEffect(() => {
        if (!courseId) return;

        const hydrateFromBundle = async () => {
            try {
                const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

                // 🔹 Use the same signature as Details page
                const bundle = await fetchCoursePageBundle(
                    courseId,
                    user.id,
                    user.accessToken,
                    timezone
                );

                setCourseInfo((prev) => ({
                    ...prev,
                    courseCode: bundle.course?.courseCode ?? "",
                    teacherId: bundle.course?.teacherId ?? "",
                    school: bundle.course?.school ?? "",
                    semester: bundle.course?.semester ?? "",
                    teacherName: bundle.course?.teacherName ?? "",
                    teacherPhone: bundle.course?.teacherPhone ?? "",
                    teacherEmail: bundle.course?.teacherEmail ?? "",
                    name: bundle.course?.name ?? "",
                    title: bundle.course?.title ?? "",
                    units: bundle.course?.courseUnitCount ?? 0,
                    contents: (bundle.courseInfoBlocks ?? []).map((block) => {
                        if (typeof block === "string") {
                            return {
                                type: "text",
                                content: block,
                            };
                        }
                    
                        if (block.type === "file") {
                            const meta = bundle.courseFiles.find(
                                f => f.fileId === block.fileId
                            );
                    
                            return {
                                id: block.id,
                                type: "file",
                                fileId: block.fileId,
                                name: meta?.name || "Untitled",
                                path: meta?.path || "",
                                size: meta?.size || 0,
                                content: "", 
                            };
                        }
                    
                        return {
                            id: block.id,
                            type: "text",
                            content: block.content ?? "<div><br></div>",
                        };
                    }),
                }));

                // keep raw original course info blocks for delete-on-edit logic
                setInitialCourseInfoContents(bundle.courseInfoBlocks ?? []);


                const assignments = (bundle.assignmentList ?? []).map((a) => ({
                    id: a.id,
                    title: a.title ?? "Untitled",
                    criteria: a.criteria ?? "Assignment",
                    type: a.criteria ?? "Assignment",
                    dueTime: a.due ?? null,
                    courseContentId: a.courseContentId ?? null,
                    contents: [],
                    status: "L",
                }));

                setAssignmentsList(assignments);

                const weeksWithAssignments = (bundle.weeks ?? []).map((w, index) => ({
                    id: w.id,
                    name: `WEEK ${index + 1}`, 
                    title: w.title ?? "",
                    description: w.description ?? "",
                    contents: (w.items ?? []).map(item => {
                        if (item.type === "text") {
                            return {
                                id: item.id,
                                type: "text",
                                content: item.content ?? "<div><br></div>",
                            };
                        }
                    
                        if (item.type === "file") {
                            const meta = bundle.courseFiles.find(f => f.fileId === item.fileId);
                    
                            return {
                                id: item.id,
                                type: "file",
                                fileId: item.fileId,
                                name: meta?.name || "Untitled",
                                path: meta?.path || "",
                                size: meta?.size || 0,
                                content: "", 
                            };
                        }
                    
                        return item;
                    }),
                    assignments: assignments.filter(
                        (a) => a.courseContentId === w.id
                    ),
                    status: "L",
                }));

                setCourseDetails(weeksWithAssignments);


                setInitialCourseContents(
                    JSON.parse(JSON.stringify(weeksWithAssignments))
                );

                setCourseFiles(
                    (bundle.courseFiles ?? []).map((f) => ({
                        id: f.fileId,
                        fileId: f.fileId,
                        type: "file",
                        name: f.name || "Untitled",
                        category: f.category || "File",
                        path: f.path,
                        size: f.size,
                    }))
                );

                setAssignmentFiles(
                    (bundle.assignmentFiles ?? []).map((f) => ({
                        id: f.fileId,
                        fileId: f.fileId,
                        assignmentId: f.assignmentId,
                        name: f.name || "Untitled",
                        assignmentType: f.assignmentType || "Assignment",
                        type: f.type,
                        path: f.path,
                        size: f.size,
                        dueTime: f.dueTime,
                    }))
                );

                const parseHour24 = (t) => {
                    if (!t || typeof t !== "string") return null;    // expect "16:00:00"
                    const [h] = t.split(":");
                    const hour = Number(h);
                    return Number.isNaN(hour) ? null : hour;
                };

                const weekdayToDayIdx = {
                    1: 0, // Monday
                    2: 1, // Tuesday
                    3: 2, // Wednesday
                    4: 3, // Thursday
                    5: 4, // Friday
                };

                const uiScheduleEvents = (bundle.schedule ?? [])
                    .map((ev) => {
                        const dayIdx = weekdayToDayIdx[ev.weekday];
                        if (dayIdx == null) return null;

                        const startHour = parseHour24(ev.startTime);
                        const endHour = parseHour24(ev.endTime);

                        if (startHour == null || endHour == null) return null;

                        const slotIdx = Math.max(0, startHour - 9);      // 09:00 → 0
                        const endIdx = Math.max(slotIdx + 1, endHour - 9);

                        const { building, classRoom } = parseLocation(ev.location ?? "");

                        return {
                            id: ev.id,
                            dayIdx,
                            slotIdx,
                            duration: endIdx - slotIdx,
                            startIdx: slotIdx,
                            endIdx,
                            dateStart: ev.startDate ?? "",
                            dateEnd: ev.endDate ?? "",
                            building,
                            classRoom,
                        };

                    })
                    .filter(Boolean);

                setScheduleEvents(uiScheduleEvents);

                // keep raw events so handleScheduleEventDelete can remove old ones
                setInitialScheduleInfoEvents(bundle.schedule ?? []);
            } catch (err) {
                console.error("⚠️ Error hydrating Edit AddContent:", err);
            }
        };

        hydrateFromBundle();
    }, [courseId, user?.id, user?.accessToken]);



    // const setInitialCourseInfo = async (courseId) => {
    //     const courseInfo = await getCourseInfo(courseId, user.accessToken);
    //     setCourseInfo(prev => ({
    //         ...prev,
    //         courseCode: courseInfo.courseCode ?? "",
    //         teacherId: courseInfo.teacherId ?? "",
    //         school: courseInfo.school ?? "",
    //         semester: courseInfo.semester ?? "",
    //         teacherName: courseInfo.teacherName ?? "",
    //         teacherPhone: courseInfo.teacherPhone ?? "",
    //         teacherEmail: courseInfo.teacherEmail ?? "",
    //         name: courseInfo.name ?? "",
    //         title: courseInfo.title ?? "",
    //         units: courseInfo.courseUnitCount ?? 0
    //     }));
    //     const contents = await getCourseContentInfo(courseId, user.accessToken);
    //     setCourseInfo(prev => ({
    //         ...prev,
    //         contents: contents
    //     }));
    //     setInitialCourseInfoContents(contents);
    // }

    // const setInitialCourseDetails = async (courseId) => {
    //     // 1. default course details
    //     const rawCourseDetails = await getCourseDetails(courseId, user.accessToken);

    //     const initialized = rawCourseDetails.map(detail => ({
    //         id: detail.id,
    //         name: detail.name ?? "",
    //         title: detail.title ?? "",
    //         description: detail.description ?? "",
    //         contents: [],
    //         assignments: [],
    //         status: "L" // L: Loaded, D: Deleted, E: Edited
    //     }));

    //     // 2. initialize course details
    //     setCourseDetails(initialized);

    //     // 3. normalize course contents
    //     const normalizedContentsArray = await Promise.all(
    //         rawCourseDetails.map(detail =>
    //             normalizeCourseContentItems(detail.items ?? [], user.accessToken, false)
    //         )
    //     );

    //     // 4. apply normalized contents
    //     let updatedCourseDetails = initialized.map((detail, index) => ({
    //         ...detail,
    //         contents: normalizedContentsArray[index] ?? []
    //     }));
    //     // 5. get assignments list and apply to course details
    //     const assignmentsListResponse = await getAssignmentListByCourseId(courseId, user.accessToken);
    //     // 4. normalize assignment contents
    //     for (const { courseContentId, assignments } of assignmentsListResponse) {
    //         const courseDetailIndex = updatedCourseDetails.findIndex(d => d.id === courseContentId);
    //         if (courseDetailIndex === -1) continue;

    //         const assignmentsWithNormalizedContents = await Promise.all(
    //             assignments.map(async (assignment) => {
    //                 const rawContents = await getAssignmentContents(assignment.id, user.accessToken);
    //                 const normalized = await normalizeCourseContentItems(rawContents, user.accessToken, false);
    //                 return {
    //                     id: assignment.id,
    //                     title: assignment.title,
    //                     type: assignment.criteria,        // rename
    //                     dueTime: assignment.due,
    //                     contents: normalized ?? [],
    //                     status: 'L' // L: Loaded, D: Deleted, E: Edited
    //                 };
    //             })
    //         );
    //         updatedCourseDetails[courseDetailIndex].assignments = assignmentsWithNormalizedContents;
    //     }

    //     // 5. final update
    //     setCourseDetails(updatedCourseDetails);
    //     setInitialCourseContents(updatedCourseDetails);
    // };

    // const setInitialScheduleEvents = async (courseId) => {
    //     // const rawScheduleEvents = await getScheduleEvents(courseId, user.id, user.accessToken);
    //     const rawScheduleEvents = await getScheduleEvents(courseId, user.id, user.accessToken);
    //     setScheduleEvents(rawScheduleEvents);
    //     setInitialScheduleInfoEvents(rawScheduleEvents);
    // };

    let content = "";
    let block = null;

    if (!isCourseContent && activeIndex !== null) {
        const week = courseDetails[activeIndex];
        const textBlock = week?.contents?.find(c => c.type === "text");

        if (textBlock && textBlock.content !== "<div><br></div>") {
            content = textBlock.content;
            block = textBlock;
        }
    } else {
        const textBlock = courseInfo?.contents?.find(c => c.type === "text");

        if (textBlock && textBlock.content !== "<div><br></div>") {
            content = textBlock.content;
            block = textBlock;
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
    // const [assignmentGroups, setAssignmentGroups] = useState([]);

    // handle click outside
    // useEffect(() => {
    //     const handleClickOutside = (event) => {
    //         if (courseUnitsRef.current && !courseUnitsRef.current.contains(event.target)
    //             && courseContentRef.current && !courseContentRef.current.contains(event.target) && !isModalOpen
    //             && assignmentsListRef.current && !assignmentsListRef.current.contains(event.target)) {
    //             setActiveIndex(null);
    //             setIsCourseContent(true);
    //         }
    //     };

    //     document.addEventListener("mousedown", handleClickOutside);
    //     return () => {
    //         document.removeEventListener("mousedown", handleClickOutside);
    //     };
    // }, [isModalOpen]);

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
        if (!block) return "";
    
        if (block.type === "image") {
            return `<img class="max-w-full w-auto h-auto max-h-[10rem]" 
                    style="max-width: 100%; height: auto;" 
                    src="${block.src}" 
                    alt="${block.alt || ''}" />`;
        }
    
        if (block.type === "text") {
            return block.content || "";
        }
    
        // Ignore file blocks in preview
        return "";
    };

    const renderUnitContent = (content) => {
        if (content) {
            if (content.type === "image") {
                return `<img class="max-w-full w-auto h-auto max-h-[10rem]" style="max-width: 100%; height: auto;" src="${content.src}" alt="${content.alt || ''}" />`;
            }
            return content.content;
        }
        return `<div class="w-full h-full resize-none border-none bg-transparent focus:outline-none text-gray-400 placeholder-gray-400">Add a content</div>`;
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

    // Validate course name format: [TAG]NAME with only one pair of brackets
    const validateCourseName = (courseName) => {
        // Check if it starts with [
        if (!courseName.startsWith("[")) {
            return { isValid: false, message: "Course name must start with [" };
        }

        // Count opening and closing brackets
        const openBrackets = (courseName.match(/\[/g) || []).length;
        const closeBrackets = (courseName.match(/\]/g) || []).length;

        // Must have exactly one pair of brackets
        if (openBrackets !== 1 || closeBrackets !== 1) {
            return { isValid: false, message: "Course name must contain exactly one pair of brackets [TAG]NAME" };
        }

        // Check if there's content between brackets and after brackets
        const match = courseName.match(/^\[([^\]]+)\](.+)$/);
        if (!match) {
            return { isValid: false, message: "Invalid format. Use [TAG]NAME" };
        }

        const tag = match[1].trim();
        const name = match[2].trim();

        // Check if tag and name are not empty
        if (!tag) {
            return { isValid: false, message: "Tag inside brackets cannot be empty" };
        }

        if (!name) {
            return { isValid: false, message: "Course name after brackets cannot be empty" };
        }

        return { isValid: true, message: "" };
    };

    // handle publish a general course
    const handlePublish = async () => {
        setIsLoading(true);
        if (courseInfo.name === "") {
            alert("Course name is required");
            setIsLoading(false);
            return;
        }

        // Validate course name format
        const validation = validateCourseName(courseInfo.name);
        if (!validation.isValid) {
            alert(validation.message);
            setIsLoading(false);
            return;
        }

        try {
            // Extract course code from [coursecode] in course name
            const courseCodeMatch = courseInfo.name.match(/\[([^\]]+)\]/);
            const extractedCourseCode = courseCodeMatch ? courseCodeMatch[1].trim() : "";

            // Create course info with extracted course code
            const courseInfoWithCode = {
                ...courseInfo,
                courseCode: extractedCourseCode || courseInfo.courseCode
            };

            const response = await handleCourseAdd(courseInfoWithCode, user.accessToken);
            if (response.data.code !== "200") {
                alert("Error publishing course");
                return;
            }

            const courseId = response.data.data.courseId;
            await handleInstructorAdd(courseId, user.id, user.accessToken);
            await handleCourseContentUpload(courseId, courseInfo.contents, user.id, user.accessToken);

            for (let i = 0; i < courseDetails.length; i++) {
                const { name, title, description, contents } = courseDetails[i];

                try {
                    const contentRes = await handleContentAdd(courseId, description, name, title, i, user.accessToken);

                    if (contentRes.data.code !== "200") {
                        alert(`Failed to add content for section ${i + 1}`);
                        continue;
                    }

                    const courseContentId = contentRes.data.data.courseContentId;

                    handleCourseDetailsContentUpload(courseId, courseContentId, contents, user.id, user.accessToken);

                    handleAssignmentsPerWeekAdd(courseId, courseContentId, courseDetails[i].assignments ?? [], user.id, user.accessToken);

                } catch (err) {
                    console.error(`Error handling section ${i + 1}:`, err);
                    alert(`An error occurred while publishing section ${i + 1}`);
                }
            }

            // handle schedule events
            handleScheduleEventsAdd(courseId, scheduleEvents, user.id, user.accessToken);

            alert(`${courseInfo.name} published successfully`);
            navigate(`/course/${courseId}`);

        } catch (error) {
            console.error("Error publishing course:", error);
            alert("Failed to publish course due to a server error");
        } finally {
            setIsLoading(false);
        }
    }

    const handleEdit = async () => {
        setIsLoading(true);

        if (courseInfo.name === "") {
            alert("Course name is required");
            setIsLoading(false);
            return;
        }

        // Validate course name format
        const validation = validateCourseName(courseInfo.name);
        if (!validation.isValid) {
            alert(validation.message);
            setIsLoading(false);
            return;
        }

        try {
            // Extract course code from [coursecode] in course name
            const courseCodeMatch = courseInfo.name.match(/\[([^\]]+)\]/);
            const extractedCourseCode = courseCodeMatch ? courseCodeMatch[1].trim() : "";

            // Create course info with extracted course code
            const courseInfoWithCode = {
                ...courseInfo,
                courseCode: extractedCourseCode || courseInfo.courseCode
            };

            const response = await handleCourseEdit(courseId, courseInfoWithCode, user.accessToken);
            if (response.data.code !== "200") {
                alert("Error editing course");
                return;
            }

            const hasChanged = JSON.stringify(initialCourseInfoContents) !== JSON.stringify(courseInfo.contents);

            if (hasChanged) {
                await handleCourseInfoContentDelete(initialCourseInfoContents, user.accessToken);
                await handleCourseContentUpload(courseId, courseInfo.contents, user.id, user.accessToken);
            } else {
                console.log("Course Info unchanged — skipping delete/upload");
            }



            // 🧹 derive deletions from courseDetails (latest state)
            const deletedWeeks = courseDetails.filter(week => week.status === "D");

            if (deletedWeeks.length > 0) {
                await handleCourseContentDelete(deletedWeeks, user.accessToken);

                const deletedAssignments = deletedWeeks.flatMap(w => w.assignments || []);
                await handleAssignmentDelete(deletedAssignments, user.accessToken);
            }

            const deletedAssignmentsInKeptWeeks = courseDetails
                .filter(week => week.status !== "D")     // only weeks we keep
                .flatMap(week => (week.assignments || []).filter(a => a.status === "D"));

            if (deletedAssignmentsInKeptWeeks.length > 0) {
                await handleAssignmentDelete(deletedAssignmentsInKeptWeeks, user.accessToken);
            }



            await handleScheduleEventDelete(initialScheduleInfoEvents, user.accessToken);
            //CHANGED BY RAJ   
            for (let i = 0; i < courseDetails.length; i++) {
                const week = courseDetails[i];

                // skip deleted or invalid
                if (!week?.status || week.status === "D") continue;

                // this is the “metadata” for the week row in courseContent table
                const metaPayload = {
                    name: week.name,
                    title: week.title,
                    description: week.description,
                    orderIndex: i,   // keep order consistent with frontend
                };

                if (week.status === "L" || week.status === "E") {
                    // ✅ Existing week: UPDATE in backend
                    if (week.id) {
                        await handleCourseContentUpdate(
                            week.id,
                            metaPayload,
                            user.accessToken
                        );
                    }

                    // If contents changed, upload them
                    if (week.status === "E") {
                        handleCourseDetailsContentUpload(
                            courseId,
                            week.id,
                            week.contents,
                            user.id,
                            user.accessToken
                        );
                    }

                    // 🔹 Only keep non-deleted assignments when syncing
                    const activeAssignments = (week.assignments || []).filter(
                        a => a.status !== "D"
                    );

                    handleAssignmentsPerWeekAdd(
                        courseId,
                        week.id,
                        activeAssignments,
                        user.id,
                        user.accessToken
                    );
                } else if (week.status === "N") {
                    // ✅ New week: the old behavior
                    const { name, title, description, contents } = week;

                    try {
                        const contentRes = await handleContentAdd(
                            courseId,
                            description,
                            name,
                            title,
                            i,
                            user.accessToken
                        );

                        if (contentRes.data.code !== "200") {
                            alert(`Failed to add content for section ${i + 1}`);
                            continue;
                        }

                        const courseContentId = contentRes.data.data.courseContentId;

                        handleCourseDetailsContentUpload(
                            courseId,
                            courseContentId,
                            contents,
                            user.id,
                            user.accessToken
                        );

                        const activeAssignments = (week.assignments || []).filter(
                            a => a.status !== "D"
                        );

                        handleAssignmentsPerWeekAdd(
                            courseId,
                            courseContentId,
                            activeAssignments,
                            user.id,
                            user.accessToken
                        );

                    } catch (err) {
                        console.error(`Error handling section ${i + 1}:`, err);
                        alert(`An error occurred while publishing section ${i + 1}`);
                    }
                }

            }
            //CHANGED BY RAJ            
            // handleAssignmentsAdd
            handleScheduleEventsAdd(courseId, scheduleEvents, user.id, user.accessToken);

            alert(`${courseInfo.name} edited successfully`);
            navigate(`/course/${courseId}`);

        } catch (error) {
            console.error("Error publishing course:", error);
            alert("Failed to publish course due to a server error");
        } finally {
            setIsLoading(false);
        }
    }

    const handleSaveModal = (updatedDetails) => {
        if (!isCourseContent) {
            const newDetails = [...courseDetails];
            newDetails[activeIndex] = updatedDetails;
            setCourseDetails(newDetails);
            const updatedCourse = newDetails[activeIndex];
            setInitialCourseContents(prev =>
                prev.map(course =>
                    course.id === updatedCourse.id && course.status === "L" && updatedCourse.status === "E"
                        ? { ...course, status: "E" }
                        : course
                )
            );
        } else {
            setCourseInfo(updatedDetails);
        }
    };

    const handleDeleteUnit = (e, index) => {
        e.stopPropagation();
        if (!window.confirm("Delete this week and all its contents?")) return;

        setCourseDetails(prev => {
            // 1. Mark deleted
            const marked = prev.map((w, i) =>
                i === index ? { ...w, status: "D" } : w
            );

            // 2. Get active weeks
            const active = marked.filter(w => w.status !== "D");

            // 3. Re-index remaining weeks (IMPORTANT FIX)
            active.forEach((w, i) => {
                w.name = `WEEK ${i + 1}`;   // rename
                w.orderIndex = i;           // keep ordering correct
            });

            // 4. Update units count
            updateCourseInfo("units", active.length);

            return [...active, ...marked.filter(w => w.status === "D")];
        });
    };


    return (

        <div className="w-full">
            {/* Header */}
            <div className="w-full flex items-center justify-between px-6 py-3 mb-2">
                {/* Back Button */}
                <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(-1)}>
                    <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
                </button>
                {/* Title */}
                <div className="flex items-center gap-1 text-lg font-semibold text-[rgba(45,55,72,1)]">
                    <span className={`text-[1.5rem] font-[550] cursor-pointer ${courseInfo.name ? 'text-[rgba(45,55,72,1)]' : 'text-gray-400'}`} onClick={handleClickCourseTitle}>{courseInfo.name || placeholderCourseName}</span>
                    <img className="ml-2" src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Publish Button */}
                <div className="flex items-center gap-3">
                    {/* <button
                        className="cursor-pointer hover:bg-[rgba(243,244,246,1)] text-sm px-3 py-2 rounded-xl border border-[rgba(160,174,192,1)] transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => isEdit ? handleEdit() : handlePublish()}
                    >
                        <span className="font-[550] text-[rgba(rgba(45,55,72,1))]">Save as draft</span>
                    </button> */}
                    <button
                        className="cursor-pointer hover:bg-[rgba(243,244,246,1)] text-sm px-3 py-2 rounded-xl border border-[rgba(160,174,192,1)] transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => navigate(-1)}
                    >
                        <span className="font-[550] text-[rgba(rgba(45,55,72,1))]">Cancel</span>
                    </button>
                    <button
                        className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => isEdit ? handleEdit() : handlePublish()}
                    >
                        <span className=" font-[550] text-white"> {isEdit ? "Save" : "Publish"}</span>
                    </button>
                </div>
            </div>
            <div className={styles.horizontalDivider}></div>
            {/* Course Units Content */}
            <div className={styles.courseUnitsContent}>
                {/* Course Units Category */}
                <div className={styles.courseUnitsCategory}>
                    <div className="relative w-full max-w-full">
                        <textarea
                            ref={courseNameRef}
                            value={courseInfo.name}
                            // onChange={(e) => { updateCourseInfo("name", e.target.value) }}
                            onChange={(e) => {
                                updateCourseInfo("name", e.target.value);
                            }}
                            // onFocus={(e) => {
                            //     const closeIdx = e.target.value.indexOf("]");
                            //     if (closeIdx >= 0) {
                            //       e.target.setSelectionRange(closeIdx, closeIdx);
                            //     }
                            // }}
                            onClick={handleClickCourseTitle}
                            placeholder={placeholderCourseName}
                            className="cursor-pointer w-[95%] resize-none overflow-hidden text-2xl font-semibold text-[rgba(45,55,72,1)] placeholder:text-[rgba(160,174,192,1)] bg-transparent border-none focus:outline-none leading-snug"
                            rows={1} // dynamically grow height if needed
                        />
                        <img
                            src="/icons/course/edit-2.png"
                            alt="edit-icon"
                            className="absolute right-0 top-1/2 transform -translate-y-1/2 cursor-pointer"
                        />
                    </div>
                    <div className={styles.unitsSkills}>
                        <p>{courseInfo.units} {courseInfo.units === 1 ? "WEEK" : "WEEKS"}</p>
                    </div>
                    <div className={styles.horizontalDivider}></div>
                    <div className={styles.courseUnitsListContainer} ref={courseUnitsRef}>
                        {courseDetails
                            .filter(detail => detail.status !== "D") // 👈 hides deleted weeks
                            .map((detail, index) => (
                                <div key={index} className={`${styles.courseUnitsItem} ${activeIndex === index ? styles.active : ""}`} onClick={() => {
                                    setActiveIndex(index);
                                    setIsCourseContent(false);
                                }}>
                                    <div className={styles.courseUnitsItemHeader}>
                                        <input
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
                                        type="text"
                                        value={detail.description}
                                        onChange={(e) => updateCourseDetail(index, 'description', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none ${detail.description === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"} `}
                                        placeholder="Add new content"
                                    /> */}
                                    </div>
                                    {courseDetails.length > 1 && (
                                        <button
                                            className="w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-red-400 cursor-pointer transition-colors duration-200 bg-[rgba(226,232,240,1)]"
                                            onClick={(e) => handleDeleteUnit(e, index)}
                                        >
                                            <img src="/icons/trash.png" alt="delete-unit" />
                                        </button>
                                    )}
                                    <button className={"w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-green-300 cursor-pointer transition-colors duration-200 bg-[rgba(226,232,240,1)]"}
                                        onClick={() => {
                                            const visibleCount = courseDetails.filter(d => d.status !== "D").length;

                                            setCourseDetails([
                                                ...courseDetails,
                                                {
                                                    name: "WEEK " + (visibleCount + 1),
                                                    description: "",
                                                    title: "",
                                                    contents: [],
                                                    assignments: [],
                                                    status: "N",
                                                },
                                            ]);

                                            updateCourseInfo("units", visibleCount + 1);
                                        }}
                                    >
                                        <span className="text-2xl">+</span>
                                    </button>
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
                            value={
                                !isCourseContent && activeIndex !== null
                                    ? courseDetails[activeIndex]?.name ?? ""
                                    : courseInfo.name ?? ""
                            }
                            onChange={(e) => {
                                if (!isCourseContent) {
                                    updateCourseDetail(activeIndex, 'name', e.target.value)
                                } else {
                                    updateCourseInfo('name', e.target.value)
                                }
                            }
                            }
                            placeholder={!isCourseContent ? "Untitled Page" : placeholderCourseName}
                            className={styles.untitledPageInput}
                        />
                        <div className={styles.descriptionWrapper}>
                            {isPlaceholderVisible(content) && (
                                <>
                                    <img className="inline-flex" src="/icons/course/ai-start.png" alt="ai-start" />
                                    <div className="w-full h-full resize-none border-none bg-transparent text-gray-400">
                                        Write, press 'space' for AI, / for commands.
                                    </div>
                                </>
                            )}
                            <div
                                className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                dangerouslySetInnerHTML={{ __html: renderBlock(block) }}
                            />
                        </div>
                    </div>

                    {/* Code below adds Filter dropdown and Search bar (RAJ) */}
                    <div className="flex flex-col gap-3 mb-4">
                        <div className="flex flex-wrap items-center gap-3 justify-between">
                            {/* Criteria filter */}
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">Filter by label:</span>
                                <select
                                    value={criteriaFilter}
                                    onChange={(e) => setCriteriaFilter(e.target.value)}
                                    className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[rgba(86,111,232,0.6)]"
                                >
                                    <option value="ALL">All</option>
                                    {criteriaOptions.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Search bar */}
                            <div className="flex-1 flex justify-end">
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    placeholder="Search assignments by name..."
                                    className="w-full max-w-xs border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[rgba(86,111,232,0.6)]"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Code above adds Filter dropdown and Search bar END (RAJ) */}

                    {/* Weighting Groups */}
                    {/* <AssignmentGroups
                        value={assignmentGroups}
                        onChange={setAssignmentGroups}
                    />
                    {/* Assignments List */}
                    {/* Filter and Search for assignments and also show more/less button */}
                    <AssignmentsList
                        ref={assignmentsListRef}
                        value={displayedAssignments}     // still fine
                        onChange={(updatedAssignments) => {
                            if (!isCourseContent) {
                                setCourseDetails(prev => {
                                    const updated = [...prev];
                                    const week = updated[activeIndex];
                                    if (!week) return prev;

                                    const existing = week.assignments || [];

                                    // 🔹 Map id → updated object for visible assignments
                                    const updatesById = new Map(
                                        (updatedAssignments || []).map(a => [a.id, a])
                                    );

                                    // 1) update existing ones
                                    const mergedExisting = existing.map(a =>
                                        updatesById.has(a.id) ? { ...a, ...updatesById.get(a.id) } : a
                                    );

                                    // 2) append new assignments (those not in existing)
                                    const newOnes = (updatedAssignments || []).filter(
                                        a => !existing.some(e => e.id === a.id)
                                    );

                                    week.assignments = [...mergedExisting, ...newOnes];

                                    updated[activeIndex] = { ...week };
                                    return updated;
                                });

                                // keep your "status = E" logic if you want, or simplify later
                                setInitialCourseContents(prev =>
                                    prev.map(course =>
                                        course.id !== courseDetails[activeIndex].id
                                            ? course
                                            : {
                                                ...course,
                                                assignments: course.assignments.map(asg =>
                                                    updatedAssignments.some(
                                                        ua => ua.id === asg.id && ua.status === "E"
                                                    )
                                                        ? { ...asg, status: "E" }
                                                        : asg
                                                ),
                                            }
                                    )
                                );
                            } else {
                                // (You can ignore / simplify summary-mode logic for now)
                            }
                        }}
                        onDelete={(assignmentId) => {
                            if (!isCourseContent) {
                                setCourseDetails(prev => {
                                    const updated = [...prev];
                                    const week = updated[activeIndex];
                                    if (!week) return prev;

                                    week.assignments = (week.assignments || []).map(a => {
                                        if (a.id !== assignmentId) return a;

                                        // 🔹 If it already exists in backend (L/E), mark as deleted
                                        if (a.status === "L" || a.status === "E") {
                                            return { ...a, status: "D" };
                                        }

                                        // 🔹 If it’s a new local assignment (N), mark to fully remove
                                        return { ...a, status: "REMOVED_LOCAL" };
                                    });

                                    // Remove new unsaved ones entirely from list
                                    week.assignments = week.assignments.filter(
                                        a => a.status !== "REMOVED_LOCAL"
                                    );

                                    updated[activeIndex] = { ...week };
                                    return updated;
                                });
                            }
                        }}
                        isCourseContent={isCourseContent}
                        isViewMode={false}
                        courseId={courseId}
                        assignmentFiles={assignmentFiles}
                    />

                    {filteredAssignments.length > INITIAL_ASSIGNMENT_COUNT && (
                        <div className="flex justify-center mt-4">
                            <button
                                className="px-4 py-2 text-sm text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors duration-200 border border-blue-200 hover:border-blue-300"
                                onClick={() => setShowAllAssignments(prev => !prev)}
                            >
                                {showAllAssignments
                                    ? "Show Less"
                                    : `Show More (${filteredAssignments.length - INITIAL_ASSIGNMENT_COUNT} more assignments)`}
                            </button>
                        </div>
                    )}

                    {isCourseContent && (
                        <Schedule
                            events={scheduleEvents}
                            onAdd={handleAddEvent}
                            onEdit={handleEditEvent}
                            onDelete={handleDeleteEvent}
                        />
                    )}

                </div>
            </div>
            <CourseContentModal
                isOpen={isModalOpen}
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
            {isLoading && (
                <div className="fixed inset-0 z-50 bg-opacity-30 backdrop-blur-sm flex items-center justify-center pointer-events-auto">
                    <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
                </div>
            )}
        </div>
    )
}

export default AddContent;