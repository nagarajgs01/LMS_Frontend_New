import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState, useRef, useEffect } from "react";
import AssignmentGroups from "./assignment-groups";
import AssignmentsList from "./assignments-list";
import CourseContentModal from "./course-contentModal";
import { useAuth } from "../../../contexts/AuthContext";
const AddContent = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeIndex, setActiveIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCourseContent, setIsCourseContent] = useState(true);
    // const [currentCourseId, setCurrentCourseId] = useState(null);
    // course info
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
    // course details info (weeks)
    const [courseDetails, setCourseDetails] = useState([
        {
            name: "UNT 1",
            description: "",
            contents: [{ description: "", file: null }]
        }
    ])
    const textareaRef = useRef(null); // for course content
    const courseTitleRef = useRef(null); // for course title
    const courseNameRef = useRef(null); // for course name
    const courseUnitsRef = useRef(null); // for course untis
    const courseContentRef = useRef(null); // for course content (right column)
    const courseContentModealRef = useRef(null); // for course content modal

    const [assignmentGroups, setAssignmentGroups] = useState([]);
    const [assignmentsList, setAssignmentsList] = useState([]);

    // handle click outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (courseUnitsRef.current && !courseUnitsRef.current.contains(event.target)
                && courseContentRef.current && !courseContentRef.current.contains(event.target) && !isModalOpen) {
                setActiveIndex(null);
                setIsCourseContent(true);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [isModalOpen]);
    const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
    useEffect(() => {
        if (courseNameRef.current) {
            courseNameRef.current.style.height = 'auto'; // Reset height
            courseNameRef.current.style.height = `${courseNameRef.current.scrollHeight}px`; // Set to scrollHeight
        }
    }, [courseInfo.name]);

    const resize = () => {
        const el = textareaRef.current;
        if (el && el.value !== "") {
            el.style.height = "auto";       // Reset height
            el.style.height = `${el.scrollHeight}px`; // Adjust to content
        } else {
            el.style.height = "30px";
        }
    };

    // useEffect(() => {
    // if (currentDescription) resize();
    // }, [currentDescription]);

    const updateCourseDetail = (index, field, value) => {
        const newDetails = [...courseDetails];
        newDetails[index][field] = value;
        setCourseDetails(newDetails);
    };
    const updateCourseDetailContent = (index, field, value) => {
        const newDetails = [...courseDetails];
        newDetails[index].contents[0][field] = value;
        setCourseDetails(newDetails);
    }
    const updateCourseInfo = (field, value) => {
        const newInfo = { ...courseInfo };
        newInfo[field] = value;
        setCourseInfo(newInfo);
    };
    // handle publish a general course
    const handlePublish = async () => {
        try {
            const response = await handleCourseAdd();

            if (response.data.code !== "200") {
                alert("Error publishing course");
                return;
            }

            const courseId = response.data.data.courseId;

            for (let i = 0; i < courseDetails.length; i++) {
                const { name, description, contents } = courseDetails[i];

                try {
                    const contentRes = await handleContentAdd(courseId, description, name);

                    if (contentRes.data.code !== "200") {
                        alert(`Failed to add content for section ${i + 1}`);
                        continue;
                    }

                    const courseContentId = contentRes.data.data.courseContentId;
                    const content = contents[0];

                    if (content.file) {
                        try {
                            const courseContentItemResponse = await handleContentItemAddWithFile(
                                courseId,
                                courseContentId,
                                content.description,
                                description,
                                content.file.file
                            );
                            if (courseContentItemResponse.data.code !== "200") {
                                alert(`Failed to add content item for section ${i + 1}: ` + courseContentItemResponse.data.msg);
                                continue;
                            }
                        } catch (err) {
                            console.error(`Error handling course content item with file section ${i + 1}:`, err);
                            alert(`An error occurred while publishing section ${i + 1}`);
                        }
                    } else {
                        try {
                            const courseContentItemResponse = await handleContentItemAdd(
                                courseContentId,
                                content.description,
                                description
                            );
                            if (courseContentItemResponse.data.code !== "200") {
                                alert(`Failed to add content item for section ${i + 1}: ` + courseContentItemResponse.data.msg);
                                continue;
                            }
                        } catch (err) {
                            console.error(`Error handling course content item section ${i + 1}:`, err);
                            alert(`An error occurred while publishing section ${i + 1}`);
                        }
                    }
                } catch (err) {
                    console.error(`Error handling section ${i + 1}:`, err);
                    alert(`An error occurred while publishing section ${i + 1}`);
                }
            }

            alert(`${courseInfo.title} published successfully`);
            navigate("/course");

        } catch (error) {
            console.error("Error publishing course:", error);
            alert("Failed to publish course due to a server error");
        }
    }
    // handle add a course with details (title, description, etc)
    const handleCourseAdd = async () => {
        try {
            const payload = {
                name: courseInfo.title,
                courseCode: courseInfo.courseCode,
                teacherId: courseInfo.teacherId,
                // instructorName: courseInfo.instructorName,
                school: courseInfo.school,
                semester: courseInfo.semester,
                teacherName: courseInfo.teacherName,
                teacherPhone: courseInfo.teacherPhone,
                teacherEmail: courseInfo.teacherEmail,
                description: courseInfo.description
            };
            const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/course/add`, payload, {
                headers: {
                    'token': user.accessToken
                }
            });
            return response;
        } catch (error) {
            console.error("Error publishing a course:", error);
        }

    }
    const handleContentAdd = async (courseId, description, title) => {
        try {
            const payload = {
                courseId: courseId,
                description: description,
                name: title
            }
            const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContent/add`, payload, {
                headers: {
                    'token': user.accessToken
                }
            });
            return response;
        } catch (error) {
            console.error("Error adding a course content:", error);
        }
    }
    const handleContentItemAdd = async (courseContentId, description, title) => {
        try {
            const payload = {
                content: description,
                folderId: courseContentId,
                title: title,
                type: "link"
            }
            const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContentItem/add`, payload, {
                headers: {
                    'token': user.accessToken
                }
            });
            return response;
        } catch (error) {
            console.error("Error adding a course content item:", error);
        }
    }

    const handleContentItemAddWithFile = async (courseId, courseContentId, description, title, file) => {
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("courseId", courseId);
            formData.append("folderId", courseContentId);
            formData.append("title", title);
            formData.append("userId", user.id);
            formData.append("analysis", 0); // you may convert to string if backend expects it
            formData.append("category", "file");
            // formData.append("description", description); // don't forget description

            const response = await axios.post(
                `${VITE_COURSE_API_DOMAIN}/courseContentItem/addWithFile`,
                formData,
                {
                    headers: {
                        'token': user.accessToken
                    }
                }
            );
            return response;
        } catch (error) {
            console.error("Error adding a course content item with file:", error);
        }
    };
    // handle update a course with details (title, description, etc)
    // const handleCourseUpdate = async () => {
    //     try {
    //         const payload = {
    //             name: courseInfo.title,
    //             courseCode: courseInfo.courseCode,
    //             teacherId: courseInfo.teacherId,
    //             // instructorName: courseInfo.instructorName,
    //             school: courseInfo.school,
    //             semester: courseInfo.semester,
    //             teacherName: courseInfo.teacherName,
    //             teacherPhone: courseInfo.teacherPhone,
    //             teacherEmail: courseInfo.teacherEmail,
    //             description: courseInfo.description
    //         };
    //         const response = await axios.put(`${VITE_COURSE_API_DOMAIN}/course/update`, payload, {
    //             headers: {
    //                 'token': user.accessToken
    //             }
    //         });
    //         return response;
    //     } catch (error) {
    //         console.error("Error updating a course:", error);
    //     }
    // }   

    const handleSaveModal = (updatedDetails) => {
        if (!isCourseContent) {
            const newDetails = [...courseDetails];
            newDetails[activeIndex] = updatedDetails;
            setCourseDetails(newDetails);
        } else {
            setCourseInfo(updatedDetails);
        }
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
                    <span className={`text-[1.5rem] font-[550] ${courseInfo.name ? 'text-[rgba(45,55,72,1)]' : 'text-gray-400'}`}>{courseInfo.name || "[CS01] Computer Programming - JavaScript and the web"}</span>
                    <img className="ml-2" src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Publish Button */}
                <div className="flex items-center gap-3">
                    <button
                        className="cursor-pointer hover:bg-[rgba(243,244,246,1)] text-sm px-3 py-2 rounded-xl border border-[rgba(160,174,192,1)] transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => handlePublish()}
                    >
                        <span className="font-[550] text-[rgba(rgba(45,55,72,1))]">Save as draft</span>
                    </button>
                    <button
                        className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => handlePublish()}
                    >
                        <span className=" font-[550] text-white">Publish</span>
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
                            onChange={(e) => updateCourseInfo('name', e.target.value)}
                            placeholder="[CS01]Computer programming - JavaScript and the web"
                            className="w-[95%] resize-none overflow-hidden text-2xl font-semibold text-[rgba(45,55,72,1)] placeholder:text-[rgba(160,174,192,1)] bg-transparent border-none focus:outline-none leading-snug"
                            rows={1} // dynamically grow height if needed
                        />
                        <img
                            src="/icons/course/edit-2.png"
                            alt="edit-icon"
                            className="absolute right-0 top-1/2 transform -translate-y-1/2 cursor-pointer"
                        />
                    </div>
                    <div className={styles.unitsSkills}>
                        <p>0 WEEK</p>
                        <p>·</p>
                        <p>0 SKILLS</p>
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
                                        type="text"
                                        value={detail.name}
                                        onChange={(e) => updateCourseDetail(index, 'name', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none text-[#A0AEC0] ${detail.name === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"}`}
                                        placeholder="Unit"
                                    />
                                    <input
                                        type="text"
                                        value={detail.description}
                                        onChange={(e) => updateCourseDetail(index, 'description', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none ${detail.description === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"} `}
                                        placeholder="Add new content"
                                    />
                                </div>
                                {true ? ( // TODO: change to check if the unit is published
                                    <button className={`w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-[#F1F4F9] cursor-pointer transition-colors duration-200 "bg-[rgba(226,232,240,1)]"`}
                                        onClick={() => setCourseDetails([...courseDetails, { name: "UNT " + (courseDetails.length + 1), description: "", contents: [{ description: "", file: null }] }])}
                                    >
                                        <span className="text-2xl">+</span>
                                    </button>
                                ) :
                                    (
                                        <button className={`w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 cursor-pointer transition-colors duration-200`}
                                        >
                                            <img src="/icons/course/notstarted.png" alt="not-started" />
                                        </button>
                                    )}
                            </div>
                        ))}
                    </div>
                </div>
                {/* Right Column */}
                <div className={styles.rightColumn}>
                    {/* Course Content */}
                    <div className={`${styles.courseContentCard}`} onClick={() => setIsModalOpen(true)} ref={courseContentRef}>
                        <h3 className={styles.courseContentTitle}>Course Content</h3>
                        <input
                            type="text"
                            value={!isCourseContent ? courseDetails[activeIndex].description : courseInfo.title}
                            onChange={(e) => {
                                if (!isCourseContent) {
                                    updateCourseDetail(activeIndex, 'description', e.target.value)
                                } else {
                                    updateCourseInfo('title', e.target.value)
                                }
                            }
                            }
                            placeholder={!isCourseContent ? "Untitled Page" : "Name your course"}
                            className={styles.untitledPageInput}
                        />
                        <div className={styles.descriptionWrapper}>
                            {(!isCourseContent ? courseDetails[activeIndex].contents[0].description === "" : courseInfo.contents.length === 0) && (
                                <img className="inline-flex" src="/icons/course/ai-start.png" alt="ai-start" />
                            )}
                            <textarea
                                ref={textareaRef}
                                value={!isCourseContent ? courseDetails[activeIndex].contents[0].description : courseInfo.contents.length === 0 ? "" : courseInfo.contents[0].content}
                                onChange={(e) => {
                                    if (!isCourseContent) {
                                        updateCourseDetailContent(activeIndex, 'description', e.target.value)
                                        resize()
                                    } else {
                                        updateCourseInfo('description', e.target.value)
                                    }
                                }}
                                className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                placeholder="Write, press 'space' for AI, / for commands."
                            />
                        </div>
                        {/* {(activeIndex !== null ? courseDetails[activeIndex].contents[0].description === "" : courseInfo.description === "") && (
                            <div className="text-base text-gray-400 cursor-pointer flex items-center mb-5">
                                <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" />
                                <span>Write, press 'space' for AI, / for commands.</span>
                            </div>
                        )} */}
                    </div>

                    {/* Weighting Groups */}
                    <AssignmentGroups
                        value={assignmentGroups}
                        onChange={setAssignmentGroups}
                    />
                    {/* Assignments List */}
                    <AssignmentsList
                        groups={assignmentGroups}
                        value={assignmentsList}
                        onChange={setAssignmentsList}
                    />
                    {/* <Assignments /> */}
                    {/* Schedule temporarily hidden */}
                    {/* <Schedule /> */}
                </div>
            </div>
            <CourseContentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialDetails={activeIndex !== null ? courseDetails[activeIndex] : courseInfo}
                onSave={handleSaveModal}
                isCourseInfo={isCourseContent}
                ref={courseContentModealRef}
            />
        </div>
    )
}

export default AddContent;