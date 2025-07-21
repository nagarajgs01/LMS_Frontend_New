import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
const CourseWeekDetail = () => {
    const { courseId, folderId, materialId } = useParams();
    const [materialName, setMaterialName] = useState("");
    const [activeMaterial, setActiveMaterial] = useState(0);
    const [materialType, setMaterialType] = useState("");
    const [courseName, setCourseName] = useState("");
    const [courseMaterials, setCourseMaterials] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        // Load data from localStorage
        const cachedData = localStorage.getItem(`course-${courseId}`);
        
        if (cachedData) {
            const { courseName: cachedCourseName, contentsMap } = JSON.parse(cachedData);
        
            setCourseName(cachedCourseName);
            // Get materials for the specific folder    
            const folderContents = contentsMap[folderId] || [];
            const materials = folderContents.map(material => ({
                type: material.type.charAt(0).toUpperCase() + material.type.slice(1),
                typeImg: material.imgSrc,
                title: material.title,
                icon: "notStarted",
                image: "/icons/course/notstarted.png",
                materialId: material.materialId,
                folderId: material.folderId,
                content: material.content
            }));

            setCourseMaterials(materials);
            // console.log(courseMaterials)
            // Find the active material
            const activeIndex = materials.findIndex(material => material.materialId === materialId);
            if (activeIndex !== -1) {
                setActiveMaterial(activeIndex);
                setMaterialName(materials[activeIndex].title);
                setMaterialType(materials[activeIndex].type.toLowerCase());
            }
        }
    }, [courseId, folderId, materialId]);

    useEffect(() => {
        if (courseMaterials.length > 0 && activeMaterial >= 0) {
            const material = courseMaterials[activeMaterial];
            setMaterialName(material.title);
            setMaterialType(material.type.toLowerCase());
            // Update URL when switching materials, maintain the same folder
            navigate(`/course/${courseId}/${folderId}/${material.materialId}`, { replace: true });
        }
    }, [activeMaterial, courseMaterials, courseId, folderId, navigate]);

    if (courseMaterials.length === 0) {
        return <div>Loading...</div>;
    }

    const handleNext = () => {
        if (activeMaterial < courseMaterials.length - 1) {
            setActiveMaterial(activeMaterial + 1);
        }
    };

    const handlePrevious = () => {
        if (activeMaterial > 0) {
            setActiveMaterial(activeMaterial - 1);
        }
    };

    return (
        <div className={styles.courseWeekDetailContainer}>
            {/* Header */}
            <div className="w-full flex items-center justify-between px-6 py-3">
                {/* Back Button */}
                <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(-1)}>
                    <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
                </button>
                {/* Title */}
                <div className="flex items-center gap-1 text-lg font-semibold text-[rgba(45,55,72,1)]">
                    Intro to programming
                    <img src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                </div>

                {/* Next Button */}
                <button className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1">
                    Next
                    <img src="/icons/course/arrow-right-v2.png" alt="arrow-right" />
                </button>
            </div>
            <div className={styles.horizontalDivider}></div>
            {/* Content */}
            <div className={styles.courseWeekDetailContent}>
                {/* Category */}
                <div className={styles.courseWeekDetailCategory}>
                    <div className={styles.courseWeekDetailListContainer}>
                        {courseMaterials.map((material, index) => (
                            <div key={index} className={`${styles.courseWeekDetailItem} ${activeMaterial === index ? styles.active : ""}`} onClick={() => setActiveMaterial(index)}>
                                <div className={styles.courseWeekDetailItemContent}>
                                    <div className={styles.courseWeekDetailItemHeader}>
                                        <img src={material.typeImg} alt={material.type} />
                                        <p className={styles.type}>{material.type}</p>
                                    </div>
                                    <p className={styles.title}>{material.title}</p>
                                </div>
                                <div
                                className={`
                                    ${styles.courseWeekDetailItemIcon}
                                    ${material.icon === "completed"
                                    ? styles[material.icon] 
                                    : activeMaterial === index
                                    ? styles.active
                                    : styles[material.icon]
                                    }
                                `}
                                />
                            </div>
                        ))}
                    </div>
                </div>
                {/* Description */}
                <div className={styles.courseWeekDetailDescription}>
                    {materialType === "video" ? (
                        <>
                        <div className={styles.courseWeekDetailVideo}>
                            <img src="/icons/course/video_sample.png" alt="video" />
                        </div>
                        <div className={styles.courseWeekDetailDescriptionHeader}>
                            <p>{materialName}</p>
                            <div className={styles.courseWeekDetailFooterActions}>
                                <p>summary</p>
                                <img src="/icons/course/summary.png" alt="summary" />  
                            </div>
                        </div>
                        <div className={styles.courseWeekDetailDescriptionTranscriptTap}>
                            <p>Transcript</p>
                        </div>
                        <div className={styles.horizontalDivider}></div>
                        <div className={styles.courseWeekDetailDescriptionTranscript}>
                            <div className={styles.courseWeekDetailDescriptionTranscriptItem}>
                                <p className={styles.transcriptTime}>00:00</p>
                                <p className={styles.transcriptText}>Companies of all types and sizes rely on user experience designers to help make their technology easier and more enjoyable to use. The demand for user experience designers is so high that a lot of companies can't fill their job openings. Luckily, there are lots of people like you who are excited to enter the field of user experience design, also known as UX design. And here's the good news. UX designers come from all kinds of backgrounds and experiences. Lots of UX jobs don't</p>
                                <div className={styles.transcriptLanguage}>
                                    <p>Transcript language:</p>
                                    <p className={styles.lightText}>English</p>
                                    <img className={styles.downArrow} src="/icons/course/arrow-down_v4.png" alt="arrow-right" />
                                </div>
                            </div>
                        </div>
                        </>
                    ) : (
                        <>
                            <div className={styles.courseWeekDetailReading}>
                                <div className={styles.courseWeekDetailReadingContent}>
                                    <h3>{materialName}</h3>
                                    {/* <p>In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most. <br></br>
                                    Normally, we teach on Khan Academy using videos, but here in programming land, we teach with something we call "talk-throughs". A talk-through is like a video, but it's actually interactive- you can pause at any time if you want to play with the code yourself, and you can spin-off if you want to make your own version of what we made. Here's an animated GIF of a talk-through (there will be sound in the actual talk-throughs!):</p> */}
                                    <p>{courseMaterials[activeMaterial].content}</p>
                                    <img className={styles.sampleReading} src="/icons/course/sample_reading.png" alt="sample-reading" />
                                    <div className={styles.courseWeekDetailDescriptionTranscriptTap}>
                                        <p>Questions</p>
                                    </div>
                                    <div className={styles.horizontalDivider}></div>
                                </div>
                                {/* <div className={styles.courseWeekDetailReadingChat}>
                                    <div className={styles.courseWeekDetailReadingChatHeader}>
                                        <img src="/icons/course/AI_blue.png" alt="AI-icon" />
                                        <p>AI Course</p>
                                        <div className={styles.spacer} />
                                        <img className="cursor-pointer" src="/icons/course/rotate-right.png" alt="arrow-right" />
                                        <img className="cursor-pointer" src="/icons/course/setting-4.png" alt="setting" />
                                    </div>
                                    <p className={styles.content}>In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most.</p>
                                    <p className={styles.asking}>Keep asking</p>
                                    <p className={styles.askingExample}>will we be teaching the concepts?</p>
                                    <p className={styles.askingExample}>will we be practice examples?</p>
                                    <div className={styles.courseWeekDetailReadingChatFooter}>
                                        <div className={styles.continueBox}>
                                            <p>Continue chatting</p>
                                            <img src="/icons/course/summary.png" alt="summarize" />
                                        </div>
                                        <div className={styles.spacer} />
                                        <img className="cursor-pointer" src="/icons/course/archive-add.png" alt="archive-add" />
                                        <img className="cursor-pointer" src="/icons/course/copy.png" alt="copy" />
                                    </div>
                                </div> */}
                            </div>
                        </>
                    )}
                </div>
            </div>
            {/* Footer */}
            <div className={styles.courseUnitsFooterContainer}>
                <div className={styles.courseUnitsFooter}>
                    <div className="flex items-center gap-1.5 ml-3 cursor-pointer">
                        <img className={styles.footerIcon} src="/icons/course/assignments.png" alt="assignments"/>
                        <span className="pointer-events-auto">Assignments</span>
                    </div>
                    <div className="flex items-center gap-1.5 cursor-pointer">
                        <img className={styles.footerIcon} src="/icons/course/posts.png" alt="posts"/>
                        <span className="pointer-events-auto">Posts</span>
                    </div>
                    <div className="flex items-center gap-1.5 cursor-pointer">
                        <img className={styles.footerIcon} src="/icons/course/note.png" alt="note" />
                        <span className="pointer-events-auto">Notes</span>
                    </div>
                    <div className={styles.courseUnitsFooterActions}>
                        <img src="/icons/course/ai_course.png" alt="ai-course" />  
                        <p>AI Course</p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CourseWeekDetail;