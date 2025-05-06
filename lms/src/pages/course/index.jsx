import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import CourseComponent from "../../sections/course/course-page-course";
import DropdownMenu from "./dropdown-menu";
const Course = () => {
    const [activeTab, setActiveTab] = useState("My Course");
    const [currentPage, setCurrentPage] = useState(1);
    const navigate = useNavigate();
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
            Favorite: false,
            id: 1
    }
    const courseList1 = Array(8)
    .fill(null)
    .map(() => ({ ...courseTemplate }));
    return (
        <div className={styles.coursesContainer}>
            <div className={styles.tabsContainer}>
                <div
                    className={`${styles.tab} ${activeTab === "My Course" ? styles.active : ""}`}
                    onClick={() => setActiveTab("My Course")}
                >
                    My Course
                </div>
                <div
                    className={`${styles.tab} ${activeTab === "My Collection" ? styles.active : ""}`}
                    onClick={() => setActiveTab("My Collection")}
                >
                    My Collection
                </div>
                <div className="flex-1"/>
                <DropdownMenu options={options} />
                <button className="mr-5 bg-[rgba(86,111,232,1)] cursor-pointer text-white font-medium px-4 text-sm font-medium rounded-lg flex items-center space-x-2 justify-center hover:bg-[rgba(86,111,232,0.9)] transition-all duration-300"
                    onClick={() => navigate("/course/add-content")}
                >
                    <span className="font-light text-[1.6rem]">+</span>
                    <span className="text-[1rem] mt-[0.1rem]">New Content</span>
                </button>          
            </div>
            <div className={styles.courseListContainer}>
                {courseList1.map((course, index) => (
                    <div key={index} className={styles.course}>
                        <CourseComponent {...course} />
                    </div>
                ))}
            </div>
            <div className={styles.paginationContainer}>
                <img className={styles.arrowLeftIcon} src="icons/course/arrow-left.png" alt="arrow-left" />
                <span className={`${styles.paginationNumber} ${currentPage === 1 ? "active" : ""}`} onClick={() => setCurrentPage(1)}>1</span>
                <span className={`${styles.paginationNumber} ${currentPage === 2 ? "active" : ""}`} onClick={() => setCurrentPage(2)}>2</span>
                <img className={styles.moreIcon} src="icons/course/more.png" alt="more" />
                <span className={`${styles.paginationNumber} ${currentPage === 9 ? "active" : ""}`} onClick={() => setCurrentPage(9)}>9</span>
                <span className={`${styles.paginationNumber} ${currentPage === 10 ? "active" : ""}`} onClick={() => setCurrentPage(10)}>10</span>
                <img className={styles.arrowRightIcon} src="icons/course/arrow-right_v2.png" alt="arrow-right" />
                <span className={styles.linesPerPage}>Lines per page</span>
                <div className={styles.linesPerPageContainer}>
                    <span className={styles.linesPerPageNumber}>1</span>
                    <span className={styles.linesPerPageTotal}>/</span>
                    <span className={styles.linesPerPageTotal}>3</span>
                    <img className={styles.linesPerPageIcon} src="icons/course/arrow-down.png" alt="arrow-down" />
                </div>
            </div>
        </div>
    )
}

export default Course;
