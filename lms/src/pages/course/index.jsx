import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import CourseComponent from "../../sections/course/course-page-course";
import DropdownMenu from "./dropdown-menu";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext.js";
import { getToken } from "../../utils/getToken";

import { useTranslation } from "react-i18next"; //Used for multi-language


const Course = () => {

    //Used for multi-language
    const { t } = useTranslation("course");

    const dayFormat = [
        t("days.monday"),
        t("days.tuesday"),
        t("days.wednesday"),
        t("days.thursday"),
        t("days.friday"),
        t("days.saturday"),
        t("days.sunday"),
    ];
    const [activeTab, setActiveTab] = useState("My Course");
    const [courseList, setCourseList] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const navigate = useNavigate();
    const { user } = useAuth();
    const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

    const options = [
        "All",
        "2025 Spring Semester",
        "2025 Fall Semester",
        "2025 Summer Session",
        "HW1",
        "HW2",
    ];
    const courseTemplate = {
        instructor: "Sylvia Reyes",
        title: "[CS01] Computer Science",
        units: "8",
        skills: "95",
        classTime: "April 18 09:00",
        classroom: "I-A Room #200",
        favorite: false,
        id: 1
    }
    useEffect(() => {
        const fetchData = async () => {
            try {
                // const token = await getToken(VITE_COURSE_API_DOMAIN, user.accessToken);
                const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/course/selectByUserId/${user.id}`, {
                    headers: {
                        'token': `${user.accessToken}`
                    }
                });
                console.log("level", response.data.data);
                if (response.data.data) {
                    const transformedCourses = response.data.data.map(course => {
                        const schedules = (course.courseSchedules || []).map(sch => ({
                            classtime: `${dayFormat[sch.weekday - 1]} ${sch.startTime.slice(0, 5)}`,
                            classroom: sch.location ?? "",
                        }));

                        return {
                            id: course.id,
                            instructor: course.teacherName,
                            title: course.name,
                            units: course.courseUnitCount,
                            skills: courseTemplate.skills,
                            schedules,
                            favorite: courseTemplate.favorite,
                            avatar: "/icons/default_avatar.jpg"
                        };
                    });
                    // const transformedCourses = response.data.data.map(course => ({
                    //         id: course.id,
                    //         instructor: course.teacherName,
                    //         title: course.name,
                    //         units: course.courseUnitCount,
                    //         skills: courseTemplate.skills,
                    //         classTime: course.courseSchedules?.[0]
                    //                     ? `${dayFormat[course.courseSchedules[0].weekday - 1]} ${course.courseSchedules[0].startTime.slice(0, 5)}`
                    //                     : "",
                    //         classroom: course.courseSchedules?.[0]?.location ?? "",
                    //         favorite: courseTemplate.favorite
                    // }));
                    setCourseList(transformedCourses);
                }
            } catch (error) {
                console.error("Error fetching messages:", error);
            }
        };
        fetchData();
    }, []);
    // pagination
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedCourses = courseList.slice(startIndex, endIndex);
    const totalPages = Math.ceil(courseList.length / itemsPerPage);

    return (
        <div className={styles.coursesContainer}>
            <div className={styles.tabsContainer}>
                <div
                    className={`${styles.tab} ${activeTab === "My Course" ? styles.active : ""}`}
                    onClick={() => setActiveTab("My Course")}
                >
                    <span className={styles.tabLabel}>
                        {t("list.tabs.myCourses")}
                    </span>
                </div>

                {/* <div
                    className={`${styles.tab} ${activeTab === "My Collection" ? styles.active : ""}`}
                    onClick={() => setActiveTab("My Collection")}
                >
                    My Collection
                </div> */}
                <div className="flex-1" />
                {/* <DropdownMenu options={options} /> */}
                {user.level !== "STUDENT" && (
                    <button
                        className="mr-5 bg-[rgba(86,111,232,1)] cursor-pointer text-white font-medium px-4 text-sm font-medium rounded-lg flex items-center space-x-2 justify-center hover:bg-[rgba(86,111,232,0.9)] transition-all duration-300"
                        onClick={() => navigate("/course/add-content")}
                    >
                        <span className="font-light text-[1.6rem]">+</span>
                        <span className="text-[1rem] mt-[0.1rem]">
                            {t("list.newContent")}
                        </span>
                    </button>
                )}
            </div>
            <div className={styles.courseListContainer}>
                {paginatedCourses.map((course, index) => (
                    <div key={index} className={styles.course}>
                        <CourseComponent {...course} />
                    </div>
                ))}
            </div>
            <div className={styles.paginationContainer}>
                <img
                    className={styles.arrowLeftIcon}
                    src="/icons/course/arrow-left.png"
                    alt="arrow-left"
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                />
                {[...Array(totalPages)].map((_, i) => (
                    <span
                        key={i}
                        className={`${styles.paginationNumber} ${currentPage === i + 1 ? styles.active : ""}`}
                        onClick={() => setCurrentPage(i + 1)}
                    >
                        {i + 1}
                    </span>
                ))}
                <img
                    className={styles.arrowRightIcon}
                    src="/icons/course/arrow-right_v2.png"
                    alt="arrow-right"
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                />
                <span className={styles.linesPerPage}>
                    {t("list.linesPerPage")}
                </span>
                <div className={styles.linesPerPageContainer}>
                    <select
                        value={itemsPerPage}
                        onChange={(e) => {
                            setItemsPerPage(Number(e.target.value));
                            setCurrentPage(1); // Reset to page 1 on change
                        }}
                    >
                        {[5, 10, 20].map((count) => (
                            <option key={count} value={count}>
                                {count}
                            </option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    )
}

export default Course;
