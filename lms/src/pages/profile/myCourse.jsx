
import CourseComponent from "../../sections/course/course-profile-about";
import styles from "./styles.module.scss";

const MyCourse = () => {
    const courseTemplate = {
        title: "[CS01] Computer Science",
        progress: 40,
        timeLeft: "3 hours",
        units: "8",
        skills: "95",
        id: 1
    }
    const courseList = Array(8)
    .fill(null)
    .map(() => ({ ...courseTemplate }));

    return (
        <div className="w-[90%] mt-10">
            {/* Title */}
            <div className="flex flex-row justify-between">
                <h3 className="text-2xl font-md">My course</h3>
                <button
                    className="inline-flex justify-center rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 cursor-pointer">
                    <span className="text-[rgba(160,174,192,1)]">Filter</span>
                    <img className="ml-3" src="/icons/roster/sort.png" alt="sort" />
                </button>
            </div>
            {/* Course List */}
            <div className={styles.courseListContainer}>
                {courseList.map((course, index) => (
                    <div key={index} className={styles.course}>
                        <CourseComponent {...course} />
                    </div>
                ))}
            </div>
        </div>
    )
}

export default MyCourse;