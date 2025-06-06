import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import CourseComponent from "../../sections/course/course-page-course";
import DropdownMenu from "./dropdown-menu";
import axios from "axios";
const Course = () => {
    const [activeTab, setActiveTab] = useState("My Course");
    const [courseList, setCourseList] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage, setItemsPerPage] = useState(10);
    const navigate = useNavigate();
    const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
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

    // useEffect(() => {
    //     const fetchData = async () => {
    //         const formData = new FormData();
    //         formData.append('courseId', 1);
    //         formData.append('dialogueId', 1);
    //         formData.append('query', "Hello");
    //         formData.append('userId', 1); 
    //         formData.append('file', null);
    //         formData.forEach((value, key) => {
    //             console.log(key, value);
    //         });
            
    //         const response = await axios.post(`${API_DOMAIN}/query`, formData);
    //         console.log(response.data);
    //     };
    //     fetchData();
    // }, []);

    // const openPreviewFunction = async (filePath) => {
    //     try {
    //       const response = await axios.get(`${API_DOMAIN}/common/readFile/`, {
    //         params: { filePath },
    //         responseType: "arraybuffer"
    //       });
    //       const fileExtension = filePath.split(".").pop().toLowerCase();
    //       const mimeType = fileExtension === "pdf" ? "application/pdf" : "image/png";
          
    //       // Create Blob URL
    //       const blob = new Blob([response.data], { type: mimeType });
    //       const fileURL = URL.createObjectURL(blob);
    
    //       if (fileExtension === "pdf") {
    //         // Open PDF in a new tab
    //         window.open(fileURL, "_blank");
    //       } else {
    //         // Set state to show image preview
    //         // setPreviewUrl(fileURL);
    //       }
    //     } catch (e) {
    //       console.error("Error fetching image:", e);
    //     }
    //   }
  
    //   const handleOpenPreview = async (file=null) => {
    //     openPreviewFunction(file);
    // }

    // useEffect(() => {
    //     const filePath = "/home/admir/SpringBoot/disk/53/Linux-installation.pdf";
    //     handleOpenPreview(filePath);
    // }, []);

    const courseList1 = Array(8)
    .fill(null)
    .map(() => ({ ...courseTemplate }));// fetch data from backend
    useEffect(() => {
        const fetchData = async () => {
            try {
                const response = await axios.get(`${API_DOMAIN}/course/selectAll`);
                if (response.data.data) {
                    const transformedCourses = response.data.data.map(course => ({
                            id: course.id,
                            instructor: course.instructorName,
                            title: course.name,
                            units: courseTemplate.units,
                            skills: courseTemplate.skills,
                            classTime: courseTemplate.classTime,
                            classroom: courseTemplate.classroom,
                            favorite: courseTemplate.favorite
                    }));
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
                <span className={styles.linesPerPage}>Lines per page</span>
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
