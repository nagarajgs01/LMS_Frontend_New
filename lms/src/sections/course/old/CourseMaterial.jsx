import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import "./CourseMaterial.scss";
const CourseMaterial = () => {
    const { id, materialId } = useParams();
    const [materialName, setMaterialName] = useState("");
    const [activeMaterial, setActiveMaterial] = useState(0);
    const [materialType, setMaterialType] = useState("");
    useEffect(() => {
        if (materialId === "1") {
            setMaterialName("What is Programming?");
            setActiveMaterial(0);
            setMaterialType("video");
        } else if (materialId === "2") {
            setMaterialName("Learning programming on Khan Academy");
            setActiveMaterial(1);
            setMaterialType("reading");
        } else if (materialId === "3") {
            setMaterialName("Using variables");
            setActiveMaterial(2);
            setMaterialType("reading");
        }
    }, []);
    useEffect(() => {
        if (activeMaterial === 0) {
            setMaterialName("What is Programming?");
            setMaterialType("video");
        } else if (activeMaterial === 1) {
            setMaterialName("Learning programming on Khan Academy");
            setMaterialType("reading");
        } else if (activeMaterial === 2) {
            setMaterialName("Using variables");
            setMaterialType("reading");
        }
    }, [activeMaterial]);
    const courseMaterials = [
        {
            type: "Video",
            typeImg: "/icons/course/video_content.png",
            title: "What is Programming?",
            icon: "completed",
            image: "/icons/course/complete.png",
        },
        {
            type: "Reading",
            typeImg: "/icons/course/book_content.png",
            title: "Learning programming on Khan Academy",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
        },
        {
            type: "Practice",
            typeImg: "/icons/course/text_content.png",
            title: "Using variables",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
        },
    ]
    
    return (
        <div className="course-material-container">
            <div className="course-material-header">
                <p>My Course</p>
                <img src="/icons/course/arrow-right_v3.png" alt="arrow-right" />
                <p>[CS01] Computer Science</p>
                <img src="/icons/course/arrow-right_v3.png" alt="arrow-right" />
                <p>{materialName}</p>
            </div>
            <div className="course-material-content">
                <div className="course-material-category">
                    <p>Intro to Programming</p>
                    <div className="horizontal-divider"></div>
                    <div className="course-material-list-container">
                        {courseMaterials.map((material, index) => (
                            <div key={index} className={`course-material-item ${activeMaterial === index ? "active" : ""}`} onClick={() => setActiveMaterial(index)}>
                                <div className="course-material-item-content">
                                    <div className="course-material-item-header">
                                        <img src={material.typeImg} alt={material.type} />
                                        <p className="type">{material.type}</p>
                                    </div>
                                    <p className="title">{material.title}</p>
                                </div>
                                <div className={`course-material-item-icon ${material.icon} ${activeMaterial === index ? "active" : ""}`}>
                                    {activeMaterial === index ? <div className="inner-circle" /> : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="course-material-description">
                    {materialType === "video" ? (
                        <>
                        <div className="course-material-video">
                            <img src="/icons/course/video_sample.png" alt="video" />
                        </div>
                        <div className="course-material-description-header">
                            <p>What is Programming?</p>
                            <div className="course-material-footer-actions">
                                <p>summary</p>
                                <img src="/icons/course/summary.png" alt="summary" />  
                            </div>
                        </div>
                        <div className="course-material-description-transcript-tap">
                            <p>Transcript</p>
                        </div>
                        <div className="horizontal-divider"></div>
                        <div className="course-material-description-transcript">
                            <div className="course-material-description-transcript-item">
                                <p className="transcript-time">00:00</p>
                                <p className="transcript-text">Companies of all types and sizes rely on user experience designers to help make their technology easier and more enjoyable to use. The demand for user experience designers is so high that a lot of companies can't fill their job openings. Luckily, there are lots of people like you who are excited to enter the field of user experience design, also known as UX design. And here's the good news. UX designers come from all kinds of backgrounds and experiences. Lots of UX jobs don't</p>
                                <div className="transcript-language">
                                    <p>Transcript language:</p>
                                    <p className="light-text">English</p>
                                    <img className="down-arrow" src="/icons/course/arrow-down_v4.png" alt="arrow-right" />
                                </div>
                            </div>
                        </div>
                        </>
                    ) : (
                        <>
                            <div className="course-material-reading">
                                <div className="course-material-reading-content">
                                    <h3>What is Programming?</h3>
                                    <p>In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most. <br></br>
                                    Normally, we teach on Khan Academy using videos, but here in programming land, we teach with something we call "talk-throughs". A talk-through is like a video, but it's actually interactive- you can pause at any time if you want to play with the code yourself, and you can spin-off if you want to make your own version of what we made. Here's an animated GIF of a talk-through (there will be sound in the actual talk-throughs!):</p>
                                    <img className="sample-reading" src="/icons/course/sample_reading.png" alt="sample-reading" />
                                    <div className="course-material-description-transcript-tap">
                                        <p>Questions</p>
                                    </div>
                                    <div className="horizontal-divider"></div>
                                </div>
                                <div className="course-material-reading-chat">
                                    <div className="course-material-reading-chat-header">
                                        <img src="/icons/course/AI_blue.png" alt="AI-icon" />
                                        <p>AI Course</p>
                                        <div className="spacer" />
                                        <img className="cursor-pointer" src="/icons/course/rotate-right.png" alt="arrow-right" />
                                        <img className="cursor-pointer" src="/icons/course/setting-4.png" alt="setting" />
                                    </div>
                                    <p className="content">In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most.</p>
                                    <p className="asking">Keep asking</p>
                                    <p className="asking-example">will we be teaching the concepts?</p>
                                    <p className="asking-example">will we be practice examples?</p>
                                    <div className="course-material-reading-chat-footer">
                                        <div className="continue-box">
                                            <p>Continue chatting</p>
                                            <img src="/icons/course/summary.png" alt="summarize" />
                                        </div>
                                        <div className="spacer" />
                                        <img className="cursor-pointer" src="/icons/course/archive-add.png" alt="archive-add" />
                                        <img className="cursor-pointer" src="/icons/course/copy.png" alt="copy" />
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
            <div className="course-detail-footer-container">
                <div className="course-detail-footer">
                    <div className="course-detail-footer-actions">
                        <img src="/icons/course/ai_course.png" alt="ai-course" />  
                        <p>AI Course</p>
                    </div>
                    <img className="footer-icon" src="/icons/course/course-footer1.png" alt="course-footer1" />
                    <img className="footer-icon" src="/icons/course/course-footer2.png" alt="course-footer2" />
                    <img className="footer-icon" src="/icons/course/course-footer3.png" alt="course-footer3" />
                    <img src="/icons/course/vertical_line.png" alt="vertical-line" />
                    <img className="footer-icon" src="/icons/course/course-footer4.png" alt="course-footer4" />
                    <img className="footer-icon" src="/icons/course/course-footer5.png" alt="course-footer5" />
                    <img className="footer-icon" src="/icons/course/vertical_line.png" alt="vertical-line" />
                    <div className="course-detail-footer-participants">
                        <img className="footer-participant-icon" src="/icons/course/avatar1.png" alt="avatar1" />
                        <img className="footer-participant-icon" src="/icons/course/avatar2.png" alt="avatar2" />
                        <img className="footer-participant-icon" src="/icons/course/avatar3.png" alt="avatar3" />
                        <img className="footer-participant-icon" src="/icons/course/avatar4.png" alt="avatar4" />
                        <img className="footer-participant-icon" src="/icons/course/avatar5.png" alt="avatar5" />
                        <img className="footer-participant-icon" src="/icons/course/avatar_more.png" alt="avatar_more" />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default CourseMaterial;