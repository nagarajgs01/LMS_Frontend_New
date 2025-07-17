import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState, useRef, useEffect } from "react";
import Assignments from "./assignments";
import Schedule from "./schedule";
import CourseContentModal from "./CourseContentModal";
import { useAuth } from "../../../contexts/AuthContext";
const AddContent = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [activeIndex, setActiveIndex] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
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
        description: "",
        title: ""
    })
    // course details info (weeks)
    const [courseDetails, setCourseDetails] = useState([
        {
            name: "UNT 1",
            description: "",
            contents: [{description: "", file: null}]
        }
    ])
    const textareaRef = useRef(null); // for course content
    const titleRef = useRef(null); // for course name
    const courseUnitsRef = useRef(null); // for course untis
    const courseContentRef = useRef(null); // for course content (right column)
    const courseContentModealRef = useRef(null); // for course content modal
    useEffect(() => {
    const handleClickOutside = (event) => {
        if (courseUnitsRef.current && !courseUnitsRef.current.contains(event.target) 
            && courseContentRef.current && !courseContentRef.current.contains(event.target) && !isModalOpen) {
                setActiveIndex(null);
        }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
        document.removeEventListener("mousedown", handleClickOutside);
    };
    }, [isModalOpen]);
    const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
    useEffect(() => {
        if (titleRef.current) {
            titleRef.current.style.height = 'auto'; // Reset height
            titleRef.current.style.height = `${titleRef.current.scrollHeight}px`; // Set to scrollHeight
        }
      }, [courseInfo.title]);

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
        const newInfo = {...courseInfo};
        newInfo[field] = value;
        setCourseInfo(newInfo);
    };
    // handle publish a general course
    const handlePublish = async () => {
        try {
            const response = await handleCourseAdd();
            if(response.data.code === "200") {
                console.log(response);
                const courseId = response.data.data.courseId;

                for(let i = 0; i < courseDetails.length; i++) {
                    const courseContentResponse = await handleContentAdd(courseId, courseDetails[i].description, courseDetails[i].name);
                    if(courseContentResponse.data.code === "200") {
                        console.log(courseContentResponse);
                        const courseContentId = courseContentResponse.data.data.courseContentId;
                        handleContentItemAdd(courseContentId, courseDetails[i].contents[0].description, courseDetails[i].description);
                    }
                }
                
                alert(`${courseInfo.title} published successfully`);
                navigate("/course");
            } else {
                alert("Error publishing course");
            }
        } catch (error) {
            console.error("Error publishing course:", error);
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
    const handleContentAdd = async ( courseId, description, title ) => {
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

    const handleContentItemAddWithFile = async (courseId, description, title, file) => {
        try {
            const payload = {
                courseId: courseId,
                description: description,
                name: title,
                file: file
            }
            const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContentItem/add`, payload, {
                headers: {
                    'token': user.accessToken
                }
            });
            return response;
        } catch (error) {
            console.error("Error adding a course content item with file:", error);
        }
    }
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
        if (activeIndex !== null) {
            console.log(updatedDetails);
            const newDetails = [...courseDetails];
            newDetails[activeIndex] = updatedDetails;
            setCourseDetails(newDetails);
            console.log(newDetails);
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
                    <span className={`text-[1.5rem] font-[550] ${courseInfo.title ? 'text-[rgba(45,55,72,1)]' : 'text-gray-400'}`}>{courseInfo.title || "[CS01] Computer Programming - JavaScript and the web"}</span>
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
                        ref={titleRef}
                        value={courseInfo.title}
                        onChange={(e) => updateCourseInfo('title', e.target.value)}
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
                            <div key={index} className={`${styles.courseUnitsItem} ${activeIndex === index ? styles.active : ""}`} onClick={() => setActiveIndex(index)}>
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
                                        placeholder="Add new UNT"
                                    />
                                </div>
                                {true ? ( // TODO: change to check if the unit is published
                                    <button className={`w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-[#F1F4F9] cursor-pointer transition-colors duration-200 "bg-[rgba(226,232,240,1)]"`}
                                            onClick={() => setCourseDetails([...courseDetails, {name: "UNT " + (courseDetails.length + 1), description: "", contents: [{description: "", file: null}]}])}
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
                    <div className={styles.courseContentContainer} onClick={() => setIsModalOpen(true)} ref={courseContentRef} >
                            <h3 className={styles.courseContentTitle}>Course Content</h3>
                            <input
                                type="text"
                                value={activeIndex !== null ? courseDetails[activeIndex].description : courseInfo.title}
                                onChange={(e) =>
                                    {
                                        if (activeIndex !== null) {
                                            updateCourseDetail(activeIndex, 'description', e.target.value)
                                        } else {
                                            updateCourseInfo('title', e.target.value)
                                        }
                                    }
                                }
                                placeholder="Untitled Page"
                                className={styles.untitledPageInput}
                            />
                            <div className={styles.descriptionWrapper}>
                                {(activeIndex !== null ? courseDetails[activeIndex].contents[0].description === "" : courseInfo.description === "") && (
                                    <img
                                        className="w-5 h-5 flex-start"
                                        src="/icons/course/edit-3.png"
                                        alt="edit-icon"
                                />
                                )}
                                <textarea
                                    ref={textareaRef}
                                    value={activeIndex !== null ? courseDetails[activeIndex].contents[0].description : courseInfo.description}
                                    onChange={(e) => {   
                                        if (activeIndex !== null) {
                                            updateCourseDetailContent(activeIndex, 'description', e.target.value)
                                            resize()
                                        } else {
                                            updateCourseInfo('description', e.target.value)
                                        }
                                    }}
                                    className="w-full h-full resize-none border-none bg-transparent focus:outline-none placeholder-gray-400"
                                    placeholder="Write something here.."
                                />
                            </div>
                            { (activeIndex !== null ? courseDetails[activeIndex].contents[0].description === "" : courseInfo.description === "") && (
                                <div className="text-base text-gray-400 cursor-pointer flex items-center mb-5">
                                    <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" />
                                    <span>Start writing with AI..</span>
                                </div>
                            )}
                    </div>
                    
                    {/* Assignments */}
                    <Assignments />
                    {/* Schedule */}
                    <Schedule />
                </div>
            </div>
            <CourseContentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialDetails={activeIndex !== null ? courseDetails[activeIndex] : courseInfo}
                onSave={handleSaveModal}
                ref={courseContentModealRef}
            />
        </div>
    )
}

export default AddContent;