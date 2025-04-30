import React, { useState } from "react";
import "./CourseComponent.scss"; // Import the SCSS file

const CourseComponent = ({
    instructor = "Instructor Name",
    title = "Course Title",
    units = "0",
    skills = "0",
    rating = "0",
    reviews = "0",
    duration = "0",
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
        <div className="course-description">
          <img src="icons/course/star-filled.png" alt="star-icon" />
          <p className="course-rating">{rating}/5</p>
          <p>({reviews} reviews)</p>
          <img src="icons/course/clock.png" alt="clock-icon" />
          <p>{duration} hours</p>
        </div>
        <span className="horizontal-divider" />
        <div className="course-button">
          View Details
          <img src="icons/course/arrow-right.png" alt="arrow-right" />
        </div>
      </div>
    );
  };
  
export default CourseComponent;
