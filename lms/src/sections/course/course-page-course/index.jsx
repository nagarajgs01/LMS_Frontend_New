import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./styles.module.scss";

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
    const [isFavorite, setIsFavorite] = useState(Favorite);
    const navigate = useNavigate();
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
            <img className={styles.shareIcon} src="icons/course/share.png" alt="share-icon" />
        </div>
      </div>
    );
  };
  
export default CourseComponent;
