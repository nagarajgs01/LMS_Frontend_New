import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useState, useRef, useEffect } from "react";
const AddContent = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [thumbnailUrl, setThumbnailUrl] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [courseInfo, setCourseInfo] = useState({
        name: "",
        courseCode: "ctest01",
        teacherId: 1,
        instructorName: "Young Cho",
        school: "Test Uni",
        semester: "Spring 2025",
        teacherName: "Young Cho",
        teacherPhone: "123",
        teacherEmail: "123"
        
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
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;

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
            const payload = {
                name: courseInfo.name,
                courseCode: courseInfo.courseCode,
                teacherId: courseInfo.teacherId,
                instructorName: courseInfo.instructorName,
                school: courseInfo.school,
                semester: courseInfo.semester,
                teacherName: courseInfo.teacherName,
                teacherPhone: courseInfo.teacherPhone,
                teacherEmail: courseInfo.teacherEmail
            };
            const response = await axios.post(`${API_DOMAIN}/course/add`, payload);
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
                    <span className="text-[1.5rem] font-[550] text-[rgba(45,55,72,1)]">{courseInfo.name}</span>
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
                        placeholder="Untitled Course"
                        className="w-[95%] resize-none overflow-hidden text-2xl font-semibold text-[rgba(45,55,72,1)] placeholder:text-[rgba(160,174,192,1)] bg-transparent border-none focus:outline-none leading-snug"
                        rows={1} // dynamically grow height if needed
                    />
                    {/* <img
                        src="/icons/course/edit-2.png"
                        alt="edit-icon"
                        className="absolute right-0 top-1/2 cursor-pointer"
                    /> */}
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
                {/* Course Units Description */}
                <div className={styles.courseUnitsDescription}>
                    {/* Thumbnail */}
                    <button
                        className="cursor-pointer w-full h-32 rounded-2xl bg-[rgba(226,232,240,1)] flex flex-col items-center justify-center text-gray-400 hover:bg-[rgba(223,230,238,1)] transition-bg duration-200 overflow-hidden"
                        onClick={() => {fileInputRef.current.click()}}>
                            {thumbnailUrl ? (
                                    <img
                                        src={thumbnailUrl}
                                        alt="Thumbnail"
                                        className="object-cover w-full h-full"
                                    />
                                ) : (
                                    <span className="text-sm font-medium flex items-center gap-2">
                                        <img src="/icons/course/gallery.png" alt="gallery" />
                                        Add thumbnail
                                    </span>
                                 )}
                    </button>
                    {/* Input */}
                    <input
                        type="file"
                        accept="image/png"
                        ref={fileInputRef}
                        className="hidden"
                        onChange={handleUploadThumbnail}
                    />
                    <div className={styles.courseUnitsDescriptionContent}>
                        <input
                            type="text"
                            value={courseDetails[activeIndex].title}
                            onChange={(e) => updateCourseDetail(activeIndex, 'title', e.target.value)}
                            placeholder="Untitled Page"
                            className={`placeholder:text-[rgba(160,174,192,1)] text-3xl font-semibold mt-6 bg-transparent border-none focus:outline-none w-full ${courseDetails[activeIndex].title === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"} `}
                        />
                       <div className="flex items-start gap-2 mt-2 text-[rgba(160,174,192,1)]">
                            {courseDetails[activeIndex].description === "" && (
                                <img
                                    className="w-5 h-5 mt-1"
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
                                className={`h-[30px] placeholder:text-[rgba(160,174,192,1)] bg-transparent border-none focus:outline-none w-full resize-none text-lg font-medium ${courseDetails[activeIndex].description === "" ? "text-[#A0AEC0]" : "text-[rgba(45,55,72,1)]"} `}
                                placeholder="Write something here.."
                            />
                        </div>
                        <div className="text-lg font-md text-[rgba(160,174,192,1)] cursor-pointer">
                            <img className="inline-flex mr-2" src="/icons/course/ai-start.png" alt="ai-start" />
                            <span>Start writing with AI..</span>
                        </div>
                    </div>
                </div>
            </div>

        </div>
    )
}

export default AddContent;