import styles from "./styles.module.scss";
import { useState, useEffect } from "react";
import { useAuth } from "../../../contexts/AuthContext";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import ChatComponent from "../../dashboard/new-content/create-content/chatbot";
import smartCache, { courseContentCache } from "../../../utils/smartCache";
const CourseUnits = () => {

    const { courseId } = useParams();
    const [activeUnit, setActiveUnit] = useState(0);
    const navigate = useNavigate();
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
    const GROUPING_API_DOMAIN = import.meta.env.VITE_GROUPING_API_DOMAIN_NAME || 'https://ec2.dev.xlearnedu.com:8088';
    const [courseName, setCourseName] = useState("");
    const { user } = useAuth();
    const [isChatbotOpen, setIsChatbotOpen] = useState(false);
    const [CourseDetails, setCourseDetails] = useState([]);
    const [dynamicCourseContents, setDynamicCourseContents] = useState({});
    const [loading, setLoading] = useState(true);
    useEffect(() => {
        const fetchCourseName = async () => {
            if (!user?.accessToken) return;

            // Check smart cache first
            const cachedData = courseContentCache.get(courseId);
            if (cachedData) {
                console.log('📋 Using cached course content');
                const { courseName: cachedCourseName, transformedContent, contentsMap } = cachedData;
                setCourseName(cachedCourseName);
                setCourseDetails(transformedContent);
                setDynamicCourseContents(contentsMap);
                setLoading(false);
                return;
            }

            try {
                setLoading(true);

                // Parallel loading of course info and content structure
                const [courseNameResponse, courseContentResponse] = await Promise.all([
                    axios.get(`${API_DOMAIN}/course/selectById/${courseId}`, {
                        headers: { 'token': user?.accessToken }
                    }),
                    axios.get(`${GROUPING_API_DOMAIN}/api/courseContent/selectAll?courseId=${courseId}`, {
                        headers: { 'token': user?.accessToken }
                    })
                ]);

                const courseName = courseNameResponse.data.data.name;
                const transformedContent = courseContentResponse.data.data.map(item => ({
                    unit: item.name,
                    title: item.description,
                    icon: "notStarted",
                    image: "/icons/course/notstarted.png",
                    courseId: courseId,
                    folder_id: item.id
                }));

                // Set basic info immediately for better UX
                setCourseName(courseName);
                setCourseDetails(transformedContent);

                // Parallel fetching of all folder contents
                const contentPromises = transformedContent.map(async (item) => {
                    try {
                        const contents = await axios.get(`${GROUPING_API_DOMAIN}/api/courseContentItem/selectAll?folderId=${item.folder_id}`, {
                            headers: { 'token': user?.accessToken }
                        });

                        return {
                            folderId: item.folder_id,
                            contents: contents.data.data.map(material => ({
                                title: material.title,
                                type: material.type || 'Reading',
                                duration: '5 min',
                                imgSrc: material.type === 'video' ? '/icons/course/video_content.png' :
                                        material.type === 'reading' ? '/icons/course/book_content.png' :
                                        '/icons/course/text_content.png',
                                alt: `${material.type}-icon`,
                                materialId: material.id,
                                folderId: item.folder_id,
                                content: material.content
                            }))
                        };
                    } catch (error) {
                        console.error(`Error fetching contents for folder ${item.folder_id}:`, error);
                        return {
                            folderId: item.folder_id,
                            contents: []
                        };
                    }
                });

                // Wait for all content to load in parallel
                const contentResults = await Promise.allSettled(contentPromises);
                const contentsMap = {};

                contentResults.forEach(result => {
                    if (result.status === 'fulfilled') {
                        const { folderId, contents } = result.value;
                        contentsMap[folderId] = contents;
                    }
                });

                setDynamicCourseContents(contentsMap);

                // Cache with smart cache (12 minutes TTL for balance between freshness and performance)
                const cacheData = {
                    courseName,
                    transformedContent,
                    contentsMap
                };
                courseContentCache.set(courseId, cacheData, 12 * 60 * 1000);

            } catch (error) {
                console.error("Error fetching course data:", error);
            } finally {
                setLoading(false);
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

    // Loading skeleton component for CourseWeeks
    const CourseWeeksSkeleton = () => (
        <div className={`${styles.courseUnitsContainer} animate-pulse`}>
            <div className={styles.courseUnitsContent}>
                <div className={styles.courseUnitsCategory}>
                    {/* Course Name Skeleton */}
                    <div className="w-64 h-8 bg-gray-300 rounded mb-4"></div>

                    {/* Units & Skills Skeleton */}
                    <div className="flex items-center gap-2 mb-4">
                        <div className="w-16 h-4 bg-gray-300 rounded"></div>
                        <div className="w-2 h-4 bg-gray-300 rounded"></div>
                        <div className="w-16 h-4 bg-gray-300 rounded"></div>
                    </div>

                    {/* Progress Bar Skeleton */}
                    <div className="mb-6">
                        <div className="w-full h-2 bg-gray-300 rounded mb-2"></div>
                        <div className="flex items-center gap-2">
                            <div className="w-20 h-4 bg-gray-300 rounded"></div>
                            <div className="w-4 h-4 bg-gray-300 rounded"></div>
                            <div className="w-16 h-4 bg-gray-300 rounded"></div>
                        </div>
                    </div>

                    {/* Button Skeleton */}
                    <div className="w-36 h-10 bg-gray-300 rounded-xl mb-6"></div>

                    {/* Units List Skeleton */}
                    <div className="space-y-3">
                        {[1, 2, 3, 4, 5].map(i => (
                            <div key={i} className="p-4 border rounded-lg">
                                <div className="w-16 h-4 bg-gray-300 rounded mb-2"></div>
                                <div className="w-full h-4 bg-gray-300 rounded"></div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right Column Skeleton */}
                <div className={styles.courseUnitsDescription}>
                    <div className="w-48 h-6 bg-gray-300 rounded mb-4"></div>

                    {/* Stats Skeleton */}
                    <div className="space-y-3 mb-6">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center gap-3">
                                <div className="w-6 h-6 bg-gray-300 rounded"></div>
                                <div className="w-12 h-4 bg-gray-300 rounded"></div>
                                <div className="w-20 h-4 bg-gray-300 rounded"></div>
                            </div>
                        ))}
                    </div>

                    {/* Description Skeleton */}
                    <div className="space-y-2 mb-4">
                        <div className="w-full h-4 bg-gray-300 rounded"></div>
                        <div className="w-full h-4 bg-gray-300 rounded"></div>
                        <div className="w-3/4 h-4 bg-gray-300 rounded"></div>
                    </div>

                    {/* Content List Skeleton */}
                    <div className="space-y-3">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="flex items-center gap-3 p-3 border rounded">
                                <div className="w-8 h-8 bg-gray-300 rounded"></div>
                                <div className="flex-1">
                                    <div className="w-32 h-4 bg-gray-300 rounded mb-1"></div>
                                    <div className="w-20 h-3 bg-gray-300 rounded"></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );

    // Show loading skeleton while data is loading
    if (loading || !CourseDetails.length) {
        return <CourseWeeksSkeleton />;
    }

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