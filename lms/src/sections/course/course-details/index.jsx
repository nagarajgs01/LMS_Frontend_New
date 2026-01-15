import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
// import axios from "axios";
import { useState, useRef, useEffect } from "react";
import axios from "axios";
import AssignmentsList from "./assignment/assignments-list";
import AssignmentDownloads from "./assignment/assignmentDownloads";
import CourseContentDownloads from "./course-contentModal/courseContentDownloads";
import CourseContentModal from "./course-contentModal";
import { useAuth } from "../../../contexts/AuthContext.js";
import { useParams } from 'react-router-dom';
import { useMemo } from "react";
import {
    getCourseInfo, getCourseContentInfo, handleCourseAdd, handleCourseContentUpload,
    handleContentAdd, handleCourseDetailsContentUpload, handleCourseEdit, getCourseDetails, normalizeCourseContentItems
} from "../add-content/course_CRUD_utils";
import { getAssignmentListByCourseId, getAssignmentContents } from "../add-content/assignment/assignment_CRUD_utils";
import { handleScheduleEventsAdd, getScheduleEvents, handleScheduleEventDelete } from "../add-content/schedule/schedule_CRUD_utils.jsx";
import Schedule from "./schedule/schedule2";
import { fetchCoursePageBundle } from "../add-content/course_CRUD_utils";
import { useTranslation } from "react-i18next"; // used to translate to multi-language
import LanguageSwitcher from "../../../components/LanguageSwitcher";

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;


const CourseDetailsPage = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const { courseId } = useParams();
    const [activeIndex, setActiveIndex] = useState(null);
    const [isCourseListOpen, setIsCourseListOpen] = useState(false);
    const [courseOptions, setCourseOptions] = useState([]);
    const dropdownRef = useRef(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCourseContent, setIsCourseContent] = useState(true);

    const [courseFiles, setCourseFiles] = useState([]);
    const [assignmentFiles, setAssignmentFiles] = useState([]);

    const [weekAssignmentFiles, setWeekAssignmentFiles] = useState([]);
    const [isWeekLoading, setIsWeekLoading] = useState(false);


    const [criteriaFilter, setCriteriaFilter] = useState("ALL");
    const [searchTerm, setSearchTerm] = useState("");

    const { t } = useTranslation("course"); // Used for multi-language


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

    //CHANGES MADE BY RAJ

    const [assignmentsList, setAssignmentsList] = useState([]);
    const [scheduleEvents, setScheduleEvents] = useState([]);
    // useEffect(() => {
    //     if (courseDetails.length > 0) {
    //         const combinedAssignments = courseDetails.flatMap((unit, index) =>
    //             (unit.assignments || []).map((assignment) => ({
    //                 ...assignment,
    //                 unitIndex: index,        // index
    //             }))
    //         );
    //         setAssignmentsList(combinedAssignments);
    //     }
    // }, [courseDetails]);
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


    const placeholderCourseName = "[Course Code] Course Name";


    // filter and search (RAJ)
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

    useEffect(() => {
        setCriteriaFilter("ALL");
        setSearchTerm("");
    }, [isCourseContent, activeIndex]);

    // Files filtered to match the currently visible assignments (RAJ)
    const filteredDownloadFiles = useMemo(() => {
        const visibleIds = new Set((filteredAssignments || []).map(a => a.id));

        const baseFiles = isCourseContent ? assignmentFiles : weekAssignmentFiles;

        if (!baseFiles || visibleIds.size === 0) return [];

        return baseFiles.filter((f) => {
            return visibleIds.has(f.assignmentId);
        });
    }, [filteredAssignments, isCourseContent, assignmentFiles, weekAssignmentFiles]);

    //END filter and search (RAJ)


    useEffect(() => {
        if (!courseId) return;

        const hydrateFromBundle = async () => {
            try {
                const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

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
                    contents: (bundle.courseInfoBlocks ?? []).map((block) =>
                        typeof block === "string" ? { type: "text", content: block } : block
                    ),
                }));

                const assignments = (bundle.assignmentList ?? []).map(a => ({
                    id: a.id,
                    title: a.title ?? "Untitled",
                    criteria: a.criteria ?? "Assignment",
                    type: a.criteria ?? "Assignment",
                    dueTime: a.due ?? null,
                    courseContentId: a.courseContentId ?? null,
                    contents: a.contents ?? []
                }));

                const weekToAssignment = {};
                assignments.forEach(asg => {
                    if (asg.courseContentId) {
                        weekToAssignment[asg.courseContentId] = asg.id;
                    }
                });

                const assignmentIdToFileIds = {};

                bundle.assignmentContents?.forEach(item => {
                    if (item.type === "file") {
                        if (!assignmentIdToFileIds[item.assignmentId]) {
                            assignmentIdToFileIds[item.assignmentId] = [];
                        }
                        assignmentIdToFileIds[item.assignmentId].push(item.fileId);
                    }
                });


                const enrichedAssignmentFiles = (bundle.assignmentFiles ?? []).map(f => ({
                    fileId: f.fileId || f.id,
                    assignmentId: f.assignmentId,
                    courseContentId: f.courseContentId,
                    name: f.name ?? "Untitled",
                    path: f.path,
                    type: f.type,
                    size: f.size,
                    assignmentType: f.assignmentType ?? f.category ?? "Homework",
                    dueTime: f.createTime ?? null,
                }));

                setAssignmentFiles(enrichedAssignmentFiles);


                setAssignmentFiles(enrichedAssignmentFiles);

                const weeksWithAssignments = (bundle.weeks ?? []).map(w => ({
                    id: w.id,
                    name: w.name,
                    title: w.title ?? "",
                    description: w.description ?? "",
                    contents: (w.items ?? []).map(item => {
                        if (typeof item === "string") return { type: "text", content: item };
                        if (item?.type === "text") return { type: "text", content: item.content ?? "" };

                        if (item?.type === "file") {
                            const meta = bundle.courseFiles.find(f => f.fileId === item.fileId);
                            return {
                                type: "file",
                                fileId: item.fileId,
                                name: meta?.name || "",
                                path: meta?.path || "",
                                size: meta?.size || 0,
                                category: meta?.category || "File",
                            };
                        }
                        return null;
                    }).filter(Boolean),

                    assignments: assignments.filter(a => a.courseContentId === w.id)
                }));

                setCourseDetails(weeksWithAssignments);
                setAssignmentsList(assignments);

                setCourseFiles(
                    (bundle.courseFiles ?? []).map(f => ({
                        id: f.fileId,
                        fileId: f.fileId,
                        name: f.name,
                        type: "file",
                        path: f.path,
                        size: f.size,
                        category: f.category || "File"
                    }))
                );


                const safeEvents = (bundle.schedule ?? [])
                    .map(ev => {
                        if (!ev) return null;

                        const weekday = ev.weekday;
                        if (!weekday) return null;

                        const dayIdx = weekday - 1; // → 0..4

                        // BACKEND FORMAT: "16:00:00"
                        const startHour = parseInt(ev.startTime?.split(":")[0], 10);
                        const endHour = parseInt(ev.endTime?.split(":")[0], 10);

                        if (isNaN(startHour) || isNaN(endHour)) {
                            console.warn("⚠️ Invalid backend time:", ev.startTime, ev.endTime);
                            return null;
                        }

                        // SLOT RANGE: 09:00–18:00
                        const slotIdx = startHour - 9;
                        const endIdx = endHour - 9;
                        const duration = endIdx - slotIdx;

                        if (slotIdx < 0 || duration <= 0) {
                            console.warn("⚠️ Skipping invalid slot:", { slotIdx, duration });
                            return null;
                        }



                        return {
                            id: ev.id,
                            weekday,
                            dayIdx,
                            slotIdx,
                            duration,
                            startIdx: slotIdx,
                            endIdx,
                            dateStart: ev.startDate ?? "",
                            dateEnd: ev.endDate ?? "",
                            building: ev.location?.split(",")[0] ?? "",
                            classRoom: ev.location?.split(",")[1] ?? ""
                        };
                    })
                    .filter(Boolean);

                setScheduleEvents(safeEvents);


            } catch (err) {
                console.error("⚠️ Error hydrating CourseDetailsPage:", err);
            }
        };


        hydrateFromBundle();
    }, [courseId, user?.id, user?.accessToken]);


    const toggleDropdown = () => {
        setIsCourseListOpen((prev) => !prev);
    };
    const handleSelect = async (item) => {
        setIsCourseListOpen(false);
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

    let block = null;
    let content = "";

    if (!isCourseContent) {
        const week = courseDetails[activeIndex];

        if (week && week.contents?.length > 0) {
            // pick FIRST text block
            const textBlock = week.contents.find(c => c.type !== "file");
            block = textBlock || null;
            content = textBlock?.content || "";
        }
    } else {
        // COURSE SUMMARY
        const textBlock = (courseInfo.contents ?? []).find(c => c.type !== "file");
        block = textBlock || null;
        content = textBlock?.content || "";
    }


    if (!block) {
        block = null;
        content = "";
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

    const weekFiles = !isCourseContent
        ? (courseDetails[activeIndex]?.contents || [])
            .filter(c => c.type === "file")
            .map(c => {
                const meta = courseFiles.find(f => f.fileId === c.fileId);
                return {
                    fileId: c.fileId,
                    id: c.fileId,
                    name: meta?.name || "Untitled",
                    path: meta?.path || "",
                    type: meta?.type || "file",
                    category: meta?.category || "File"
                };
            })
        : courseFiles;


    const weekAssignmentIds = !isCourseContent
        ? (courseDetails[activeIndex]?.assignments ?? []).map(a => a.id)
        : assignmentsList.map(a => a.id);

    const visibleAssignments = useMemo(() => {
        return !isCourseContent
            ? courseDetails[activeIndex]?.assignments ?? []
            : assignmentsList;
    }, [isCourseContent, courseDetails, activeIndex, assignmentsList]);



    const currentWeekAssignmentIds = new Set(
        (!isCourseContent && activeIndex !== null)
            ? (courseDetails[activeIndex]?.assignments ?? []).map(a => a.id)
            : assignmentsList.map(a => a.id) // course summary → all assignments
    );


    const filteredAssignmentFiles = useMemo(() => {
        if (isCourseContent || activeIndex === null) {
            return assignmentFiles;   // summary → all files
        }

        const weekId = courseDetails[activeIndex]?.id;
        if (!weekId) return [];

        return assignmentFiles.filter(f => f.courseContentId === weekId);
    }, [assignmentFiles, isCourseContent, activeIndex, courseDetails]);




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
                    <span className={`text-[1.5rem] font-[550] cursor-pointer ${courseInfo.name ? 'text-[rgba(45,55,72,1)]' : 'text-gray-400'}`} onClick={handleClickCourseTitle}>{courseInfo.name || t("detail.defaultCourseTitle")}</span>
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

                    <LanguageSwitcher />

                    <button
                        className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => navigate(`/roster/${courseId}`)}
                    >
                        <span className="font-[550] text-white">
                            {t("detail.manageGroup")}
                        </span>
                    </button>
                    {user.level !== "STUDENT" && (
                        <button
                            // disabled={true}
                            className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                            onClick={() => navigate(`/course/add-content/${courseId}`)}
                        >
                            <span className="font-[550] text-white">
                                {t("detail.editCourse")}
                            </span>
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
                            placeholder={t("detail.defaultCoursePlaceholder")}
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
                        <p>
                            {courseInfo.units}{" "}
                            {Number(courseInfo.units) === 1
                                ? t("card.weeksSingular")
                                : t("card.weeksPlural")}
                        </p>
                    </div>
                    <div className={styles.horizontalDivider}></div>
                    <div className={styles.courseUnitsListContainer} ref={courseUnitsRef}>
                        {courseDetails.map((detail, index) => {
                            // 👇 safe: works even if contents is undefined or empty
                            const nonFileContents = (detail.contents || []).filter(c => c.type !== "file");
                            const previewBlock = nonFileContents.length > 0 ? nonFileContents[0] : null;

                            return (
                                <div
                                    key={index}
                                    className={`${styles.courseUnitsItem} ${activeIndex === index ? styles.active : ""}`}
                                    onClick={async () => {

                                        setIsWeekLoading(true);   // <-- START LOADING
                                        setActiveIndex(index);
                                        setIsCourseContent(false);

                                        const currentWeek = courseDetails[index];
                                        const assignments = currentWeek.assignments || [];

                                        const allFiles = [];

                                        for (const asg of assignments) {
                                            try {
                                                const res = await axios.get(

                                                    //NEED TO SWAP THIS UNCOMMENTED CODE WITH THE NEXT LINE AND DELETE THE API LINK (RAJ)

                                                    `${VITE_COURSE_API_DOMAIN}/assignmentContentItem/selectByAssignmentId/${asg.id}`,
                                                    // `https://api.xlearnedu.com:8084/api/assignmentContentItem/selectByAssignmentId/${asg.id}`,
                                                    { headers: { token: user.accessToken } }
                                                );

                                                const items = res.data.data || [];

                                                items
                                                    .filter(i => i.type === "file")
                                                    .forEach(i => {
                                                        const meta = assignmentFiles.find(f => f.fileId === i.fileId);

                                                        allFiles.push({
                                                            assignmentId: asg.id,
                                                            fileId: i.fileId,
                                                            courseContentId: asg.courseContentId,
                                                            name: meta?.name || "Untitled",
                                                            path: meta?.path || "",
                                                            type: meta?.type || "",
                                                            size: meta?.size || 0,
                                                            assignmentType: meta?.assignmentType || "Assignment",
                                                            dueTime: meta?.dueTime || null
                                                        });
                                                    });

                                            } catch (err) {
                                                console.error("Error fetching assignment files:", err);
                                            }
                                        }
                                        setWeekAssignmentFiles(allFiles);

                                        setIsWeekLoading(false); // <-- STOP LOADING
                                    }}

                                >
                                    <div className={styles.courseUnitsItemHeader}>
                                        <input
                                            readOnly={isViewMode}
                                            type="text"
                                            value={detail.name}
                                            onChange={(e) => updateCourseDetail(index, 'name', e.target.value)}
                                            className={`bg-transparent border-none focus:outline-none text-[#A0AEC0] ${detail.name === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"
                                                }`}
                                            placeholder={t("detail.unitPlaceholder")}

                                        />
                                        <div
                                            className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                            dangerouslySetInnerHTML={{
                                                __html: renderUnitContent(previewBlock),
                                            }}
                                        />
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                </div>
                {/* Right Column */}
                <div className={styles.rightColumn}>
                    {/* Course Content */}
                    <div
                        className={`${styles.courseContentCard}`}
                        onClick={() => {
                            if (isCourseContent) {
                                const normalizedContents = (courseInfo.contents ?? []).map(block => {
                                    if (block.type !== "file") return block;

                                    const meta = courseFiles.find(f => f.fileId === block.fileId);

                                    return {
                                        ...block,
                                        name: meta?.name || "Untitled File",
                                        path: meta?.path || "",
                                        size: meta?.size || 0,
                                    };
                                });

                                setCourseInfo(prev => ({
                                    ...prev,
                                    contents: normalizedContents,
                                }));
                            } else if (activeIndex != null) {
                                const currentWeek = courseDetails[activeIndex];

                                const normalizedWeekContents = (currentWeek?.contents ?? []).map(block => {
                                    if (block.type !== "file") return block;

                                    const meta = courseFiles.find(f => f.fileId === block.fileId);

                                    return {
                                        ...block,
                                        name: meta?.name || "Untitled File",
                                        path: meta?.path || "",
                                        size: meta?.size || 0,
                                    };
                                });

                                setCourseDetails(prev => {
                                    const copy = [...prev];
                                    copy[activeIndex] = {
                                        ...copy[activeIndex],
                                        contents: normalizedWeekContents,
                                    };
                                    return copy;
                                });
                            }

                            setIsModalOpen(true);
                        }}
                        ref={courseContentRef}
                    >

                        <h3 className={styles.courseContentTitle}>
                            {!isCourseContent ? t("detail.weeklySummary") : t("detail.courseSummary")}
                        </h3>

                        <input
                            type="text"
                            value={
                                !isCourseContent
                                    ? (courseDetails[activeIndex]?.name ?? "")
                                    : (courseInfo.name ?? "")
                            }
                            onChange={(e) => {
                                if (!isCourseContent) {
                                    updateCourseDetail(activeIndex, 'name', e.target.value);
                                } else {
                                    updateCourseInfo('name', e.target.value);
                                }
                            }}
                            placeholder={
                                !isCourseContent
                                    ? t("detail.untitledPagePlaceholder")
                                    : placeholderCourseName
                            }

                            className={styles.untitledPageInput}
                        />

                        <div className={styles.descriptionWrapper}>
                            {isPlaceholderVisible(content) && (
                                <>
                                    <img className="inline-flex" src="/icons/course/ai-start.png" alt="ai-start" />
                                    <div className="w-full h-full resize-none border-none bg-transparent text-gray-400">
                                        {t("detail.aiHelperHint")}
                                    </div>
                                </>
                            )}

                            <div
                                className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                dangerouslySetInnerHTML={{
                                    __html: renderBlock(block)
                                }}
                            />
                        </div>
                    </div>

                    <CourseContentDownloads
                        courseDetails={weekFiles}
                        isCourseContent={isCourseContent}
                    />

                    {/* Filter + Search for assignments (RAJ) */}
                    <div className="flex flex-col gap-3 mb-4 mt-2">
                        <div className="flex flex-wrap items-center gap-3 justify-between">
                            {/* Criteria filter */}
                            <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600">
                                    {t("detail.filterByLabel")}
                                </span>
                                <select
                                    value={criteriaFilter}
                                    onChange={(e) => setCriteriaFilter(e.target.value)}
                                    className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[rgba(86,111,232,0.6)]"
                                >
                                    <option value="ALL">{t("detail.filterAll")}</option>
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
                                    placeholder={t("detail.searchAssignmentsPlaceholder")}

                                    className="w-full max-w-xs border border-gray-300 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-[rgba(86,111,232,0.6)]"
                                />
                            </div>
                        </div>
                    </div>
                    {/* Filter + Search for assignments END (RAJ) */}

                    {/* Assignments List */}
                    <AssignmentsList
                        ref={assignmentsListRef}
                        value={filteredAssignments}
                        onChange={(updatedAssignments) => {
                            if (!isCourseContent) {
                                // Update assignments inside a specific WEEK
                                const updated = [...courseDetails];
                                updated[activeIndex] = {
                                    ...updated[activeIndex],
                                    assignments: updatedAssignments,
                                };
                                setCourseDetails(updated);
                            } else {
                                // Course summary mode -> assignmentsList only
                                setAssignmentsList(updatedAssignments);
                            }
                        }}
                        isViewMode={isViewMode}
                        isCourseContent={isCourseContent}
                        courseId={courseId}
                        assignmentFiles={assignmentFiles}
                    />


                    {isWeekLoading ? (
                        <div className="w-full text-center py-10">
                        </div>
                    ) : (
                        <AssignmentDownloads
                            assignments={visibleAssignments}
                            assignmentFiles={
                                isCourseContent ? assignmentFiles : weekAssignmentFiles
                            }
                            isCourseContent={isCourseContent}
                        />
                    )}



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

        </div>
    )
}

export default CourseDetailsPage;