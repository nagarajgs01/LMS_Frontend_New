import { useState } from "react";
import styles from "./styles.module.scss";
import CourseCard from "./course-card";
export default function DashboardCourse({courses}) {
    const [selected, setSelected] = useState("All");
    const options = ["All", "Collect", "HW1"];

    return (
        <div>
            <div className="flex justify-between items-center">
                <h1 className="font-semibold text-[1.2rem] text-primary-color ml-1">My Course</h1>
                <div className="flex-1"/>
                <div className="flex gap-2">
                    {options.map((label) => (
                        <button
                        key={label}
                        onClick={() => setSelected(label)}
                        className={`px-4 py-1 rounded-lg font-medium transition cursor-pointer
                            ${selected === label 
                            ? "bg-[rgba(86,111,232,1)] text-white" 
                            : "bg-transparent text-gray-400 hover:text-gray-600"}
                        `}
                        >
                        {label}
                        </button>
                    ))}
                </div>
            </div>
            <div className={styles.horizontalLine}/>
            <div className="grid grid-cols- xl:grid-cols-2 gap-4">
                {courses.map((course) => (
                    <CourseCard key={course.title} {...course} />
                ))}
            </div>
        </div>

    )
}