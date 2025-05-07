import styles from "./styles.module.scss";
import { useNavigate } from "react-router-dom";
import { useState, useRef, useEffect } from "react";
const AddContent = () => {
    const navigate = useNavigate();
    const fileInputRef = useRef(null);
    const [thumbnailUrl, setThumbnailUrl] = useState(null);
    const [activeIndex, setActiveIndex] = useState(0);
    const [courseDetails, setCourseDetails] = useState([
        {
            unit: "UNT 1",
            title: "",
            description: ""
        }
    ])
    const textareaRef = useRef(null);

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
    const handleUploadThumbnail = (event) => {
        const file = event.target.files?.[0];
        if (file && file.type === 'image/png') {
          // pass to parent or upload logic
          setThumbnailUrl(URL.createObjectURL(file));
        } else {
          alert('Please upload a PNG image.');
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
                    <span className="text-[1.5rem] font-[550] text-[rgba(45,55,72,1)]">[CS01]Computer programming - JavaScript and the web</span>
                    <img className="ml-2" src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Publish Button */}
                <div className="flex items-center gap-3">
                    <button className="cursor-pointer hover:bg-[rgba(243,244,246,1)] text-sm px-3 py-2 rounded-xl border border-[rgba(160,174,192,1)] transition flex items-center gap-1 transition-all duration-300">
                        <img src="/icons/course/publish-icon.png" alt="publish-draft" />
                        <span className="font-[550] text-[rgba(160,174,192,1)]">Publish</span>
                    </button>
                    <button className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1 transition-all duration-300">
                        <span className=" font-[550] text-white">Publish</span>
                    </button>
                </div>
            </div>
            <div className={styles.horizontalDivider}></div>
            {/* Course Units Content */}
            <div className={styles.courseUnitsContent}>
                {/* Course Units Category */}
                <div className={styles.courseUnitsCategory}>
                    <p>
                        [CS01]Computer programming - JavaScript and the web
                        <img className="inline-flex ml-3" src="/icons/course/edit-2.png" alt="edit-icon" />
                    </p>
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
                                    <button className={`w-8 h-8 rounded-lg flex items-center justify-center text-gray-400 hover:bg-[#F1F4F9] cursor-pointer transition-colors duration-200`}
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