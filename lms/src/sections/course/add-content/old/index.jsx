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
    const fileInputRef = useRef(null);
    const [thumbnailUrl, setThumbnailUrl] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [courseInfo, setCourseInfo] = useState({
        name: "",
        courseCode: "",
        teacherId: user.id,
        instructorName: user.name,
        school: "Test Uni",
        semester: "Spring 2025",
        teacherName: user.name,
        teacherPhone: user.phone ? user.phone : "",
        teacherEmail: user.email
    })
    const [courseDetails, setCourseDetails] = useState([
        {
            unit: "UNT 1",
            title: "",
            description: ""
        }
    ])
    const textareaRef = useRef(null);
    const titleRef = useRef(null);
    const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

    useEffect(() => {
        if (titleRef.current) {
            titleRef.current.style.height = 'auto'; // Reset height
            titleRef.current.style.height = `${titleRef.current.scrollHeight}px`; // Set to scrollHeight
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

    useEffect(resize, [courseDetails[activeIndex].description]);
    const updateCourseDetail = (index, field, value) => {
        const newDetails = [...courseDetails];
        newDetails[index][field] = value;
        setCourseDetails(newDetails);
    };
    const updateCourseInfo = (field, value) => {
        const newInfo = {...courseInfo};
        newInfo[field] = value;
        setCourseInfo(newInfo);
    };
    const handleUploadThumbnail = (event) => {
        const file = event.target.files?.[0];
        if (file && file.type === 'image/png') {
          // pass to parent or upload logic
          setThumbnailUrl(URL.createObjectURL(file));
        } else {
          alert('Please upload a PNG image.');
        }
      };
    const handlePublish = async () => {
        try {
            if (!courseInfo.name || courseInfo.name.trim() === "") {
                alert("Course name is required");
                return;
            }
            if (!courseInfo.courseCode || courseInfo.courseCode.trim() === "") {
                alert("Course code is required");
                return;
            }
            const payload = {
                name: courseInfo.name,
                courseCode: courseInfo.courseCode,
                teacherId: courseInfo.teacherId,
                // instructorName: courseInfo.instructorName,
                school: courseInfo.school,
                semester: courseInfo.semester,
                teacherName: courseInfo.teacherName,
                teacherPhone: courseInfo.teacherPhone,
                teacherEmail: courseInfo.teacherEmail
            };
            const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/course/add`, payload, {
                headers: {
                    'token': user.accessToken
                }
            });
            if(response.data.code === "200") {
                alert(`${payload.name} published successfully`);
                navigate("/course");
            } else {
                alert("Error publishing course");
            }
        } catch (error) {
            console.error("Error publishing course:", error);
        }
    }
    const handleSaveModal = (updatedDetails) => {
        const newDetails = [...courseDetails];
        newDetails[activeIndex] = updatedDetails;
        setCourseDetails(newDetails);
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
                    <span className="text-[1.5rem] font-[550] text-[rgba(45,55,72,1)]">[CS01]Computer programming - JavaScript and the web</span>
                    <img className="ml-2" src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Publish Button */}
                <div className="flex items-center gap-3">
                    <button 
                        className="cursor-pointer hover:bg-[rgba(243,244,246,1)] text-sm px-3 py-2 rounded-xl border border-[rgba(160,174,192,1)] transition flex items-center gap-1 transition-all duration-300"
                        onClick={() => handlePublish()}
                    >
                        <img src="/icons/course/publish-icon.png" alt="publish-draft" />
                        <span className="font-[550] text-[rgba(160,174,192,1)]">Publish</span>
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
                    <div className={styles.courseUnitsListContainer}>
                        {courseDetails.map((detail, index) => (
                            <div key={index} className={`${styles.courseUnitsItem} ${activeIndex === index ? styles.active : ""}`} onClick={() => setActiveIndex(index)}>
                                <div className={styles.courseUnitsItemHeader}>
                                    <input
                                        type="text"
                                        value={detail.unit}
                                        onChange={(e) => updateCourseDetail(index, 'unit', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none text-[#A0AEC0]`}
                                        placeholder="Unit"
                                    />
                                    <input
                                        type="text"
                                        value={detail.title}
                                        onChange={(e) => updateCourseDetail(index, 'title', e.target.value)}
                                        className={`bg-transparent border-none focus:outline-none ${detail.title === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"} `}
                                        placeholder="Add new UNT"
                                    />
                                </div>
                                {detail.title === "" ? (
                                    <button className={`w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-[#F1F4F9] cursor-pointer transition-colors duration-200 "bg-[rgba(226,232,240,1)]"`}
                                            onClick={() => setCourseDetails([...courseDetails, {unit: "UNT " + (courseDetails.length + 1), title: "", description: ""}])}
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
                    <div className={styles.topRow}>
                        {/* Course Content */}
                        <div className={styles.courseContentContainer} onClick={() => setIsModalOpen(true)}>
                            <h3 className={styles.courseContentTitle}>Course Content</h3>
                            <input
                                type="text"
                                value={courseDetails[activeIndex].title}
                                onChange={(e) => updateCourseDetail(activeIndex, 'title', e.target.value)}
                                placeholder="Untitled Page"
                                className={styles.untitledPageInput}
                            />
                            <div className={styles.descriptionWrapper}>
                                {courseDetails[activeIndex].description === "" && (
                                    <img
                                        className="w-5 h-5"
                                        src="/icons/course/edit-3.png"
                                        alt="edit-icon"
                                />
                                )}
                                <textarea
                                    ref={textareaRef}
                                    value={courseDetails[activeIndex].description}
                                    onChange={(e) =>
                                        {
                                            updateCourseDetail(activeIndex, 'description', e.target.value)
                                            resize()
                                        }
                                    }
                                    className={styles.descriptionTextarea}
                                    placeholder="Write something here.."
                                />
                            </div>
                            <div className={styles.aiWriter}>
                                <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" />
                                <span>Start writing with AI..</span>
                            </div>
                        </div>

                        {/* Assignments */}
                        <Assignments />
                    </div>

                    {/* Schedule */}
                    <Schedule />
                </div>
            </div>
            <CourseContentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialDetails={courseDetails[activeIndex]}
                onSave={handleSaveModal}
            />
        </div>
    )
}

export default AddContent;