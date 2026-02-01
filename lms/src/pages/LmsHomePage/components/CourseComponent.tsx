import React, {Suspense, useState} from "react";
import styles from "./CourseComponent.module.scss";
import CourseCard from "./CourseCard";
import {useRequiredAuth} from "@/contexts/RequiredAuthContext";
import {useSuspenseQuery} from "@tanstack/react-query";
import {courseApiService} from "@/apis/services/course-api";

const CourseComponent: React.FC = () => {
  const [selected, setSelected] = useState("All");
  const options = ["All", "Collect", "HW1"];
  
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="flex justify-between items-center">
        <h1 className="font-semibold text-[1.2rem] text-primary-color ml-1">My Course</h1>
        <div className="flex-1"/>
        <div className="flex gap-2">
          {options.map((label) => (
            <button type="button"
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
      <CoursesList/>
    </Suspense>
  )
}

const CoursesList: React.FC = () => {
  const {user} = useRequiredAuth();
  const {data} = useSuspenseQuery({
    queryKey: ['courses-list', user.id],
    queryFn: async () => {
      return (await courseApiService.getCourseCatalogues()).data;
    },
    staleTime: 0,
    gcTime: 0,
    retry: 2,
    retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
  });
  
  return (
    <div className="grid grid-cols- xl:grid-cols-2 gap-4">
      {data.map((course) => (
        <CourseCard key={course.name} course={course}/>
      ))}
    </div>
  )
}

export default CourseComponent;