import {Course} from "@/pages/LmsHomePage/types";
import React from "react";

interface MockCourseCardProps extends Course {
  'data-testid'?: string;
}

const MockCourseCard: React.FC<MockCourseCardProps> = ({
                                                         id,
                                                         instructor,
                                                         title,
                                                         subtitle,
                                                         avatar,
                                                         'data-testid': testId,
                                                       }) => (
  <div
    data-testid={testId || `course-card-${id}`}
    className="course-card"
  >
    <h3 data-testid={`course-card-${id}-title`}>{title}</h3>
    <p data-testid={`course-card-${id}-instructor`}>{instructor}</p>
    <p>{subtitle}</p>
    <img src={avatar} alt={`Instructor ${instructor}`}/>
  </div>
);

// noinspection JSUnusedGlobalSymbols
export default MockCourseCard;