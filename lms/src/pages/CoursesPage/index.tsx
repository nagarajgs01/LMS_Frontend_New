import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import styles from "./index.module.scss";
import {useAuth} from "@/contexts/AuthContext";
import {useTranslation} from "react-i18next";
import {CourseInfoThumbnail} from "./types";
import CourseItem from "@/pages/CoursesPage/CourseItem";

const CoursesPage: React.FC = () => {
  const {t} = useTranslation("course");
  const navigate = useNavigate();
  const {user} = useAuth();
  
  const [activeTab, setActiveTab] = useState("My Course");
  const [courseList] = useState<CourseInfoThumbnail[]>([{
    courseCode: "Test",
    name: "Test Course",
    teacherName: "Test Teacher",
    courseUnitsCount: 4
  },{
    courseCode: "Test",
    name: "Test Course",
    teacherName: "Test Teacher",
    courseUnitsCount: 4
  },{
    courseCode: "Test",
    name: "Test Course",
    teacherName: "Test Teacher",
    courseUnitsCount: 4
  },{
    courseCode: "Test",
    name: "Test Course",
    teacherName: "Test Teacher",
    courseUnitsCount: 4
  }]); // 这里替换为你的数据获取
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  
  // 分页计算
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedCourses = courseList.slice(startIndex, endIndex);
  const totalPages = Math.ceil(courseList.length / itemsPerPage);
  
  // 这里添加数据获取逻辑
  // useEffect(() => {
  //   // 你的数据获取逻辑
  // }, []);
  
  return (
    <div className={styles.pageContainer}>
      <div className={styles.contentContainer}>
        <div className={styles.tabsContainer}>
          <div
            className={`${styles.tab} ${activeTab === "My Course" ? styles.active : ""}`}
            onClick={() => setActiveTab("My Course")}
          >
            <span className={styles.tabLabel}>
              {t("list.tabs.myCourses")}
            </span>
          </div>
          
          <div className={styles.tabSpacer}/>
          
          {user?.level !== "STUDENT" && (
            <button
              className={styles.addButton}
              onClick={() => navigate("/course/add-content")}
            >
              <span className={styles.addIcon}>+</span>
              <span className={styles.addText}>
                {t("list.newContent")}
              </span>
            </button>
          )}
        </div>
        
        <div className={styles.courseGrid}>
          {paginatedCourses.map((course, index) => (
            <CourseItem
              key={`${course.courseCode}-${index}`}
              {...course}
            />
          ))}
        </div>
        
        {courseList.length > 0 && (
          <div className={styles.paginationContainer}>
            <button
              className={styles.paginationButton}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              disabled={currentPage === 1}
            >
              <svg className={styles.arrowIcon} viewBox="0 0 24 24">
                <path fill="currentColor" d="M15.41 16.59L10.83 12l4.58-4.59L14 6l-6 6 6 6 1.41-1.41z"/>
              </svg>
            </button>
            
            <div className={styles.pageNumbers}>
              {[...Array(totalPages)].map((_, i) => (
                <button
                  key={i}
                  className={`${styles.pageButton} ${currentPage === i + 1 ? styles.active : ""}`}
                  onClick={() => setCurrentPage(i + 1)}
                >
                  {i + 1}
                </button>
              ))}
            </div>
            
            <button
              className={styles.paginationButton}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              disabled={currentPage === totalPages}
            >
              <svg className={styles.arrowIcon} viewBox="0 0 24 24">
                <path fill="currentColor" d="M8.59 16.59L13.17 12 8.59 7.41 10 6l6 6-6 6-1.41-1.41z"/>
              </svg>
            </button>
            
            <div className={styles.pageSizeSelector}>
              <span className={styles.pageSizeLabel}>
                {t("list.linesPerPage")}
              </span>
              <select
                className={styles.pageSizeSelect}
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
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
        )}
      </div>
    </div>
  );
};

export default CoursesPage;