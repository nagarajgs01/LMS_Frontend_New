import styles from "./styles.module.scss";
import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext.js";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ChatComponent from "../../dashboard/new-content/create-content/chatbot";
const CourseUnits = () => {

    const { courseId } = useParams();
    const [activeUnit, setActiveUnit] = useState(0);
    const navigate = useNavigate();
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
    const [courseName, setCourseName] = useState("");
    const { user } = useAuth();
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);
    const [CourseDetails, setCourseDetails] = useState([]);
    const [dynamicCourseContents, setDynamicCourseContents] = useState({});
    useEffect(() => {
        const fetchCourseName = async () => {
            if (!user?.accessToken) return;

            // Check localStorage cache first
            const cachedData = localStorage.getItem(`course-${courseId}`);
            const cacheExpiry = localStorage.getItem(`course-${courseId}-expiry`);
            
            if (cachedData && cacheExpiry && Date.now() < parseInt(cacheExpiry)) {
                const { courseName: cachedCourseName, transformedContent, contentsMap } = JSON.parse(cachedData);
                setCourseName(cachedCourseName);
                setCourseDetails(transformedContent);
                setDynamicCourseContents(contentsMap);
                return;
            }

            try {
                const course_name = await axios.get(`${API_DOMAIN}/course/selectById/${courseId}`, {
                    headers: {
                        'token': `${user?.accessToken}`
                    }
                });

                const response = await axios.get(`https://dev.xlearnedu.com:8088/api/courseContent/selectAll?courseId=${courseId}`, {
                    headers: {
                        'token': `${user?.accessToken}`
                    }
                });

                // Transform the response data into required format
                const transformedContent = response.data.data.map(item => ({
                    unit: item.name,
                    title: item.description,
                    icon: "notStarted",
                    image: "/icons/course/notstarted.png",
                    courseId: courseId,
                    folder_id: item.id
                }));
                setCourseName(course_name.data.data.name);
                setCourseDetails(transformedContent);


                // Fetch course contents for each folder
                const contentsMap = {};
                for (const item of transformedContent) {
                    try {
                        // Store in localStorage with 1-hour expiry
                        const expiryTime = Date.now() + (60 * 60 * 1000); // 1 hour from now
                        localStorage.setItem(`course-${courseId}-expiry`, expiryTime.toString());
                        const folderId = item.folder_id;
                        // api link below needs to be changed later for production
                        const contents = await axios.get(`https://dev.xlearnedu.com:8088/api/courseContentItem/selectAll?folderId=${folderId}`, {
                            headers: {
                                'token': `${user?.accessToken}`
                            }
                        });
                        // console.log(contents);
                        contentsMap[folderId] = contents.data.data.map(material => ({
                            title: material.title,
                            type: material.type || 'Reading',
                            duration: '5 min',
                            imgSrc: material.type === 'video' ? '/icons/course/video_content.png' : material.type === 'reading' ? '/icons/course/book_content.png' : '/icons/course/text_content.png',
                            alt: `${material.type}-icon`,
                            materialId: material.id,
                            folderId: item.folder_id,
                            content: material.content
                        }));
                    } catch (error) {
                        console.error("Error fetching course contents:", error);
                        contentsMap[item.folder_id] = [];
                    }
                }
                setDynamicCourseContents(contentsMap);
                
                // Save to localStorage
                localStorage.setItem(`course-${courseId}`, JSON.stringify({
                    courseName: course_name.data.data.name,
                    transformedContent,
                    contentsMap
                }));
            } catch (error) {
                console.error("Error fetching course name:", error);
            }
        }
        fetchCourseName();
    }, [courseId, user]);


    // const courseDetails = [
    //     {
    //         unit: "WEEK 1",
    //         title: "Intro to JS: Drawing & Animation",
    //         icon: "completed",
    //         image: "/icons/course/complete.png",
    //         courseId: "1"
    //     },
    //     {
    //         unit: "WEEK 2",
    //         title: "Intro to HTML/CSS: Making webpages",
    //         icon: "notStarted",
    //         image: "/icons/course/notstarted.png",
    //         courseId: "1"
    //     },
    //     {
    //         unit: "WEEK 3",
    //         title: "Intro to SQL: Querying and managing data",
    //         icon: "notStarted",
    //         image: "/icons/course/notstarted.png",
    //         courseId: "1"
    //     },
    //     {   
    //         unit: "WEEK 4",
    //         title: "Advanced JS: Games & Visualizations",
    //         icon: "notStarted",
    //         image: "/icons/course/notstarted.png",
    //         courseId: "1"
    //     },  
    //     {
    //         unit: "WEEK 5",
    //         title: "Advanced JS: Natural Simulations",
    //         icon: "notStarted",
    //         image: "/icons/course/notstarted.png",
    //         courseId: "1"
    //     },  
    //     {
    //         unit: "WEEK 6",
    //         title: "HTML/JS: Making webpages interactive",
    //         icon: "notStarted",
    //         image: "/icons/course/notstarted.png",
    //         courseId: "1"
    //     }
    // ]
    // console.log(courseDetails)

    const [showCourseContents, setShowCourseContents] = useState(true);


    // const courseContents = [
    //     {
    //         title: "What is Programming?",
    //         type: "Videos",
    //         duration: "5 min",
    //         imgSrc: "/icons/course/video_content.png",
    //         alt: "video-icon",
    //         materialId: "1"
    //       },
    //       {
    //         title: "Learning programming on Khan Academy",
    //         type: "Reading",
    //         duration: "5 min",
    //         imgSrc: "/icons/course/book_content.png",
    //         alt: "book-icon",
    //         materialId: "2"
    //       },
    //       {
    //         title: "Using variables",
    //         type: "Practice",
    //         duration: "5 min",
    //         imgSrc: "/icons/course/text_content.png",
    //         alt: "text-icon",
    //         materialId: "3"
    //       }
    // ]


    // Get course contents for the active unit
    const getCurrentFolderContents = () => {
        if (!CourseDetails[activeUnit]) return [];
        const folderId = CourseDetails[activeUnit].folder_id;
        return dynamicCourseContents[folderId] || [];
    };

    const courseContents = getCurrentFolderContents();


    return (
        <div className={styles.courseUnitsContainer}>
            <div className={styles.courseUnitsContent}>
                <div className={styles.courseUnitsCategory}>
                    <p>{courseName}</p>
                    <div className={styles.unitsSkills}>
                        <p>8 WEEKS</p>
                        <p>·</p>
                        <p>15 SKILLS</p>
                    </div>
                    <div className={styles.courseProgressBarContainer}>
                        <div className={styles.courseProgressBar}>
                            <div
                                className={styles.courseProgressBarFill}
                                style={{ width: "40%", backgroundColor: "#566FE8" }}
                            />
                        </div>
                        <div className={styles.courseDescription}>
                            <p className={styles.courseRating}>40% complete</p>
                            <img src="/icons/course/clock-light.png" alt="clock-icon" />
                            <p className={styles.courseLightText}>3 hours left</p>
                        </div>
                    </div>
                    <button className="bg-[rgba(86,111,232,1)] min-w-[150px] w-1/3 cursor-pointer text-white text-sm px-3 py-2 rounded-xl font-medium hover:bg-[rgba(86,111,232,0.9)] transition">
                        Continue learning
                    </button>
                    <div className={styles.horizontalDivider}></div>
                    <div className={styles.courseUnitsListContainer}>
                        {/* line below is dynamic. Old courseDetails is static called "courseDetails" */}
                        {CourseDetails.map((detail, index) => (
                            <div key={index} className={`${styles.courseUnitsItem} ${activeUnit === index ? styles.active : ""}`} onClick={() => setActiveUnit(index)}>
                                <div className={styles.courseUnitsItemHeader}>
                                    <p className={styles.unit}>{detail.unit}</p>
                                    <p className={styles.title}>{detail.title}</p>
                                </div>
                                <div
                                className={`
                                    ${styles.courseUnitsItemIcon}
                                    ${detail.icon === "completed"
                                    ? styles[detail.icon] 
                                    : activeUnit === index
                                    ? styles.active
                                    : styles[detail.icon]
                                    }
                                `}
                                />
                            </div>
                        ))}
                    </div>
                </div>
                <div className={styles.courseUnitsDescription}>
                    <div className={styles.courseUnitsDescriptionHeader}>
                        <img className={styles.arrowDownIcon} src="/icons/course/arrow-down_v2.png" alt="arrow-down" />
                        <p>
                            {CourseDetails[activeUnit] ? 
                                `${CourseDetails[activeUnit].unit}: ${CourseDetails[activeUnit].title}` : 
                                'Loading...'}
                        </p>
                    </div>
                    <div className={styles.courseUnitsDescriptionInfoContainer}>
                        <div className={styles.courseUnitsDescriptionInfo}>
                            <img src="/icons/course/video.png" alt="video-icon" />
                            <p className={styles.left}>44 min</p>
                            <p className={styles.right}>of videos left</p>
                        </div>
                        <div className={styles.courseUnitsDescriptionInfo}>
                            <img src="/icons/course/book.png" alt="book-icon" />
                            <p className={styles.left}>44 min</p>
                            <p className={styles.right}>of readings left</p>
                        </div>
                        <div className={styles.courseUnitsDescriptionInfo}>
                            <img src="/icons/course/practice.png" alt="practice-icon" />
                            <p className={styles.left}>44</p>
                            <p className={styles.right}>of practice left</p>
                        </div>
                    </div>
                    <div className={styles.horizontalDivider}></div>
                    <div className={styles.courseUnitsDescriptionContent}>
                        <p>Have you ever wondered what it takes to make drawings come to life? Well, we have to speak to our computer in a special language. In this unit, we will learn how to use the programming language JavaScript and Processing JavaScript to make ...</p>
                    </div>
                    <div className={styles.showMoreButton}>
                        <img src="/icons/course/arrow-down_blue.png" alt="arrow-down" />
                        <a>Show Learning Objectives</a>
                    </div>
                    <div className={styles.courseUnitsTitleContainer}>
                        <div className={`${styles.courseUnitsTitleHeader} ${showCourseContents ? styles.active : ""}`} onClick={() => setShowCourseContents(!showCourseContents)}>
                            <img className="cursor-pointer" src="/icons/course/arrow-down_content.png" alt="arrow-down" />
                            <p>Intro to programming</p>
                        </div>

                        {showCourseContents && (
                            <>
                                <div className={styles.horizontalDivider}></div>
                                <div className={styles.courseUnitsTitleList}>
                                    {dynamicCourseContents[CourseDetails[activeUnit]?.folder_id]?.map((content, index) => (
                                        <div className={styles.courseUnitsTitleItem} key={index} onClick={() => navigate(`/course/${CourseDetails[activeUnit].courseId}/${content.folderId}/${content.materialId}`)}>
                                            <img src={content.imgSrc} alt={content.alt} />
                                            <div className={styles.courseUnitsTitleItemContent}>
                                                <p>{content.title}</p>
                                                <div className={styles.titleItemFooter}>
                                                    <p>{content.type}</p>
                                                    <p className={styles.separator}>·</p>
                                                    <p>{content.duration}</p>
                                                </div>
                                            </div>
                                        </div>                                            
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
            {!isChatbotOpen && (
                <div className={styles.courseUnitsFooterContainer}>
                        <div className={styles.courseUnitsFooter}>
                            <div className="flex items-center gap-1.5 ml-3 cursor-pointer" onClick={() => navigate(`/course/${courseId}/file-management`)}>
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
                            <div className={styles.courseUnitsFooterActions} onClick={() => { setIsChatbotOpen(true); }}>
                                <img src="/icons/course/ai_course.png" alt="ai-course" />  
                                <p>AI Course</p>
                            </div>
                    </div>
                </div>
            )}
            {isChatbotOpen && <ChatComponent setIsChatbotOpen={setIsChatbotOpen}/>}
        </div>
    )
}

export default CourseUnits;