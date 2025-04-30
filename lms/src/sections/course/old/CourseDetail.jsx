import "./CourseDetail.scss";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
const CourseDetail = () => {
    const [activeUnit, setActiveUnit] = useState(0);
    const navigate = useNavigate();
    const courseDetails = [
        {
            unit: "UNIT 1",
            title: "Intro to JS: Drawing & Animation",
            icon: "completed",
            image: "/icons/course/complete.png",
            courseId: "1"
        },
        {
            unit: "UNIT 2",
            title: "Intro to HTML/CSS: Making webpages",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
            courseId: "1"
        },
        {
            unit: "UNIT 3",
            title: "Intro to SQL: Querying and managing data",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
            courseId: "1"
        },
        {   
            unit: "UNIT 4",
            title: "Advanced JS: Games & Visualizations",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
            courseId: "1"
        },  
        {
            unit: "UNIT 5",
            title: "Advanced JS: Natural Simulations",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
            courseId: "1"
        },  
        {
            unit: "UNIT 6",
            title: "HTML/JS: Making webpages interactive",
            icon: "not-started",
            image: "/icons/course/notstarted.png",
            courseId: "1"
        }
    ]
    const courseContents = [
        {
            title: "What is Programming?",
            type: "Videos",
            duration: "5 min",
            imgSrc: "/icons/course/video_content.png",
            alt: "video-icon",
            materialId: "1"
          },
          {
            title: "Learning programming on Khan Academy",
            type: "Reading",
            duration: "5 min",
            imgSrc: "/icons/course/book_content.png",
            alt: "book-icon",
            materialId: "2"
          },
          {
            title: "Using variables",
            type: "Practice",
            duration: "5 min",
            imgSrc: "/icons/course/text_content.png",
            alt: "text-icon",
            materialId: "3"
          }
    ]
    return (
        <div className="course-detail-container">
            <div className="course-detail-header">
                <p>My Course</p>
                <img src="/icons/course/arrow-right_v3.png" alt="arrow-right" />
                <p>[CS01] Computer Science</p>
            </div>
            <div className="course-detail-content">
                <div className="course-detail-category">
                    <p>[CS01]Computer programming - JavaScript and the web</p>
                    <div className="unitsSkills">
                        <p>8 UNITS</p>
                        <p>·</p>
                        <p>15 SKILLS</p>
                    </div>
                    <div className="course-progress-bar-container">
                        <div className="course-progress-bar">
                            <div
                                className="course-progress-bar-fill"
                                style={{ width: "40%", backgroundColor: "#566FE8" }}
                            />
                        </div>
                        <div className="course-description">
                            <p className="course-rating">40% complete</p>
                            <img src="/icons/course/clock-light.png" alt="clock-icon" />
                            <p className="course-light-text">3 hours left</p>
                        </div>
                    </div>
                    <div className="horizontal-divider"></div>
                    <div className="course-detail-list-container">
                        {courseDetails.map((detail, index) => (
                            <div key={index} className={`course-detail-item ${activeUnit === index ? "active" : ""}`} onClick={() => setActiveUnit(index)}>
                                <div className="course-detail-item-header">
                                    <p className="unit">{detail.unit}</p>
                                    <p className="title">{detail.title}</p>
                                </div>
                                <div className={`course-detail-item-icon ${detail.icon} ${activeUnit === index ? "active" : ""}`}>
                                    {activeUnit === index ? <div className="inner-circle" /> : null}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <div className="course-detail-description">
                    <div className="course-detail-description-header">
                        <img className="arrow-down-icon" src="/icons/course/arrow-down_v2.png" alt="arrow-down" />
                        <p>{courseDetails[activeUnit].unit}</p>
                        <p className="separator">:</p>
                        <p>{courseDetails[activeUnit].title}</p>
                    </div>
                    <div className="course-detail-description-info-container">
                        <div className="course-detail-description-info">
                            <img src="/icons/course/video.png" alt="video-icon" />
                            <p className="left">44 min</p>
                            <p className="right">of videos left</p>
                        </div>
                        <div className="course-detail-description-info">
                            <img src="/icons/course/book.png" alt="book-icon" />
                            <p className="left">44 min</p>
                            <p className="right">of readings left</p>
                        </div>
                        <div className="course-detail-description-info">
                            <img src="/icons/course/practice.png" alt="practice-icon" />
                            <p className="left">44</p>
                            <p className="right">of practice left</p>
                        </div>
                    </div>
                    <div className="horizontal-divider"></div>
                    <div className="course-detail-description-content">
                        <p>Have you ever wondered what it takes to make drawings come to life? Well, we have to speak to our computer in a special language. In this unit, we will learn how to use the programming language JavaScript and Processing JavaScript to make ...</p>
                    </div>
                    <div className="show-more-button">
                        <img src="/icons/course/arrow-down_blue.png" alt="arrow-down" />
                        <a>Show Learning Objectives</a>
                    </div>
                    <div className="course-detail-title-container">
                        <div className="course-detail-title-header">
                            <img className="cursor-pointer" src="/icons/course/arrow-down_content.png" alt="arrow-down" />
                            <p>Intro to programming</p>
                        </div>
                        <div className="horizontal-divider"></div>
                        <div className="course-detail-title-list">
                            {courseContents.map((content, index) => (
                                <div className="course-detail-title-item" key={index} onClick={() => navigate(`/course/${courseDetails[activeUnit].courseId}/${content.materialId}`)}>
                                    <img src={content.imgSrc} alt={content.alt} />
                                    <div className="course-detail-title-item-content">
                                    <p>{content.title}</p>
                                    <div className="title-item-footer">
                                        <p>{content.type}</p>
                                        <p className="separator">·</p>
                                        <p>{content.duration}</p>
                                    </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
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

export default CourseDetail;