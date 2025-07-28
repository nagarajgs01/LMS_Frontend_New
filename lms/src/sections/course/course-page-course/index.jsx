import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";
import axios from "axios";
import { useAuth } from "../../../contexts/AuthContext";

const CourseComponent = ({
    instructor = "Instructor Name",
    title = "Course Title",
    units = "0",
    skills = "0",
    classTime = "classTime",
    classroom = "classroom",
    Favorite = false,
    id = 1
  }) => {
    const { user } = useAuth();
    const [isFavorite, setIsFavorite] = useState(Favorite);
    const [showMenu, setShowMenu] = useState(false);
    const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
    const navigate = useNavigate();
    const menuRef = useRef(null);
    const handleDelete = async () => {
      setShowMenu(false);
      if (window.confirm(`Do you want to delete "${title}"?`)) {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/course/delete/${id}`, {
          headers: {
            'token': user.accessToken
          }
        });
        console.log(response);
        if (response.data.code !== "200") {
          alert("Failed to delete course.");
        } else {
          alert("Course deleted successfully.");
          window.location.href = "/course";
        }
      }
    };
    useEffect(() => {
      const handleClickOutside = (event) => {
        if (menuRef.current && !menuRef.current.contains(event.target)) {
          setShowMenu(false);
        }
      };
    
      document.addEventListener("mousedown", handleClickOutside);
      return () => {
        document.removeEventListener("mousedown", handleClickOutside);
      };
    }, []);
    return (
      <div className={styles.courseContainer}>
        <div className={styles.courseHeader}>
          <img className={styles.courseHeaderInstructorImage} src="icons/course/instructor.png" alt="course-icon" />
          <div className={styles.courseHeaderInstructor}>
            <h1>{instructor}</h1>
            <p>Instructor</p>
          </div>
          <div className={styles.spacer}></div>
          <img
            className={styles.courseHeaderMenuIcon}
            src={isFavorite ? "icons/course/star-filled.png" : "icons/course/star.png"}
            alt="menu-icon"
            onClick={() => setIsFavorite(!isFavorite)}
          />
          <img className={styles.courseHeaderMenuIcon} src="icons/course/notification.png" alt="menu-icon" />
        </div>
  
        <h1>{title}</h1>
        <p>{units} UNITS · {skills} SKILLS</p>
        <div className={styles.spacer}></div>
        <div className={styles.classInfoContainer}>
            <div>
                <p className={styles.title}>Class Time</p>
                <p className={styles.content}>{classTime}</p>
            </div>
            <div>
                <p className={styles.title}>Classroom</p>
                <p className={styles.content}>{classroom}</p>
            </div>
        </div>
        <span className={styles.horizontalDivider} />
        <div className={styles.courseFooter}>
            <div className={styles.courseButton} onClick={() => navigate(`/course/${id}`)}>
                View Details
                <img src="icons/course/arrow-right.png" alt="arrow-right" />
            </div>
            <div className="relative inline-block">
            {user.level !== "STUDENT" && ( <img className={styles.moreIcon} src="icons/course/more.png" alt="more-icon" onClick={() => setShowMenu((prev) => !prev)}/>)}
              {showMenu && (
                <div ref={menuRef} className="absolute top-full min-w-35 right-0 mt-2 bg-white border border-[rgba(226,232,240,1)] rounded shadow-lg rounded-lg z-10">
                  {/* <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => navigate(`/course/add-content/${id}`)}> */}
                  <div className="px-4 py-2 hover:bg-gray-100 cursor-pointer" onClick={() => setShowMenu(false)}>
                    Share Course
                  </div>
                  <div className="px-4 py-2 hover:bg-red-50 cursor-pointer text-red-500" onClick={handleDelete} >
                    Delete Course
                  </div>
                </div>
              )}
            </div>
        </div>
      </div>
    );
  };
  
export default CourseComponent;
