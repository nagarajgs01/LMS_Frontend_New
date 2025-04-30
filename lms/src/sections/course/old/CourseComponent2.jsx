import React, { useState } from "react";
import "./CourseComponent.scss"; // Import the SCSS file

const CourseComponent = ({
    instructor = "Instructor Name",
    title = "Course Title",
    units = "0",
    skills = "0",
    progress = 40, // number from 0 to 100
    timeLeft = "0 hours",
    Favorite = false
  }) => {
    const [isFavorite, setIsFavorite] = useState(Favorite);
  
    return (
      <div className="course-container">
        <div className="course-header">
          <img className="course-header-instructor-image" src="icons/course/instructor.png" alt="course-icon" />
          <div className="course-header-instructor">
            <h1>{instructor}</h1>
            <p>Instructor</p>
          </div>
          <div className="spacer"></div>
          <img
            className="course-header-menu-icon"
            src={isFavorite ? "icons/course/star-filled.png" : "icons/course/star.png"}
            alt="menu-icon"
            onClick={() => setIsFavorite(!isFavorite)}
          />
          <img className="course-header-menu-icon" src="icons/course/notification.png" alt="menu-icon" />
        </div>
  
        <h1>{title}</h1>
        <p>{units} UNITS · {skills} SKILLS</p>
        <div className="spacer"></div>
        <div className="course-progress-bar">
          <div
            className="course-progress-bar-fill"
            style={{ width: `${progress}%`, backgroundColor: "#566FE8" }}
          />
        </div>
  
        <div className="course-description">
          <p className="course-rating">{progress}% complete</p>
          <img src="icons/course/clock-light.png" alt="clock-icon" />
          <p className="course-light-text">{timeLeft} left</p>
        </div>
        <span className="horizontal-divider" />
        <div className="course-button">
          Resume Course
          <img src="icons/course/arrow-right.png" alt="arrow-right" />
        </div>
      </div>
    );
  };
  
  export default CourseComponent;
