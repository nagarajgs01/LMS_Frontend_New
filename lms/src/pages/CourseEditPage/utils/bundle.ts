import axios from 'axios';

export async function fetchCoursePageBundle(courseId: any, token: string, timezone: string) {
  try {
    const API = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
    
    const headers = {
      token,
      "X-Timezone": timezone,
    };
    
    const courseLookup = await axios.get(`${API}/course/selectById/${courseId}`, {headers});
    const teacherId = courseLookup?.data?.data?.teacherId;
    
    const [
      courseRes,
      weeksRes,
      courseInfoRes,
      assignmentsRes,
      courseFilesRes,
      assignmentFilesRes,
      scheduleRes
    ] = await Promise.all([
      axios.get(`${API}/course/selectById/${courseId}`, {headers}),
      
      axios.get(`${API}/courseContent/selectByCourseIdWithItems/${courseId}`, {headers}),
      
      axios.get(`${API}/courseContentItem/selectCourseInfo/${courseId}`, {headers}),
      
      axios.get(`${API}/assignment/selectByCourseId/${courseId}`, {headers}),
      
      // NEED TO CHANGE THE FILE_API(8084) TO API(8080) WHEN THE API IS DEPLOYED IN STABLE SERVER
      axios.get(`${API}/courseContentItem/selectCourseFilesByCourseId`, {
        params: {courseId},
        headers: {token},
      }),
      
      // NEED TO CHANGE THE FILE_API(8084) TO API(8080) WHEN THE API IS DEPLOYED IN STABLE SERVER
      axios.get(`${API}/assignmentContentItem/selectAssignmentFilesByCourseId`, {
        params: {courseId},
        headers: {token},
      }),
      
      axios.get(
        `${API}/courseSchedule/selectAll?courseId=${courseId}&professorId=${teacherId}`,
        {headers}
      )
    ]);
    
    const assignmentList =
      (assignmentsRes?.data?.data ?? []).flatMap((group) =>
        (group.assignments ?? []).map((a) => ({
          id: a.id,
          title: a.title,
          criteria: a.criteria,
          due: a.due,
          courseContentId: a.courseContentId,
        }))
      );
    
    const courseFiles = (courseFilesRes?.data?.data ?? []).map(f => ({
      fileId: f.id,
      name: f.name ?? "Untitled",
      path: f.path,
      type: f.type,
      category: f.category ?? "Course Slides",
      badgeType: f.category ?? "Course Slides",
    }));
    
    
    const assignmentFiles = (assignmentFilesRes?.data?.data ?? []).map(f => ({
      fileId: f.id,
      assignmentId: f.assignmentId,
      name: f.name ?? "Untitled",
      path: f.path,
      type: f.type,
      assignmentType: f.category ?? "Homework",
      dueTime: f.createTime,
    }));
    
    return {
      course: courseRes?.data?.data ?? {},
      weeks: weeksRes?.data?.data ?? [],
      courseInfoBlocks: courseInfoRes?.data?.data ?? [],
      assignmentList,
      courseFiles,
      assignmentFiles,
      schedule: scheduleRes?.data?.data ?? [],
    };
    
  } catch (err) {
    console.error("Error fetching course bundle:", err);
    throw err;
  }
}