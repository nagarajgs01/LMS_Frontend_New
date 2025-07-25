import axios from "axios";

const VITE_ASSIGNMENT_API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';
const formatToDateTimeString = (input) => {
    const date = new Date(input);
    const pad = (n) => String(n).padStart(2, '0');
  
    const year = date.getFullYear();
    const month = pad(date.getMonth() + 1);
    const day = pad(date.getDate());
    const hours = pad(date.getHours());
    const minutes = pad(date.getMinutes());
    const seconds = pad(date.getSeconds());
  
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  };

  export const getAssignmentInfo = async (courseId, token) => {
    try {
        const response = await axios.get(`${VITE_ASSIGNMENT_API_DOMAIN}/assignment/selectByCourseId/${courseId}`, {
            headers: {
                'token': token,
                'X-Timezone': getBrowserTimeZone(),
            }
        });
        if (response.data.code !== "200") {
            alert("Error fetching assignment info");
            return;
        }
        const responseData = response.data.data;
        return responseData;
    } catch (error) {
        console.error("Error fetching assignment info:", error);
    }
  }
  export const handleAssignmentAdd = async (courseId, description, dueTime, type, title, userId, token) => {
      const due = formatToDateTimeString(dueTime); // "2025-07-26 13:16:00"
      const start = formatToDateTimeString(new Date())
      const payload = {
        allowedSubmissionTimes: 3,
        averageGrade: 50,
        courseId,
        criteria: type,
        description,
        due, // e.g., "2025-01-03 11:00:00"
        gradePublish: 3,
        groupMode: "",
        groupSize: 1,
        highestGrade: 100,
        lowestGrade: 80,
        start,
        submissionNum: 5,
        title,
        userId
      };
      try {
          const response = await axios.post(
              `${VITE_ASSIGNMENT_API_DOMAIN}/assignment/add`,
              payload,
              {
                  headers: {
                      token: token,
                      'X-Timezone': getBrowserTimeZone(),
                  }
              }
          );
          if (response.data.code !== "200") {
              alert("Error adding assignment");
              console.log("🧾 response", response);
          }
          console.log(`✅ Added assignment: ${title}`);

      } catch (error) {
      console.error("Error adding assignment:", error);
      throw error;
    }
  };

