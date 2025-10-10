import axios from 'axios';
import { deduplicateRequest } from '../../../../utils/requestDeduplication';

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
const timeSlots = [
  "09:00:00", "10:00:00", "11:00:00", "12:00:00",
  "13:00:00", "14:00:00", "15:00:00", "16:00:00",
  "17:00:00", "18:00:00"
];
const getBrowserTimeZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/Los_Angeles';

export const handleScheduleEventsAdd = async (courseId, scheduleEvents, userId, accessToken) => {
     try {
        scheduleEvents.forEach(async (event) => {
            const payload = {
                courseId: courseId,
                professorId: userId,
                weekday: event.dayIdx + 1,
                startTime: timeSlots[event.slotIdx],
                endTime: timeSlots[event.slotIdx + event.duration],
                startDate: event.dateStart,
                endDate: event.dateEnd,
                location: event.building + ", " + event.classRoom,
                timezone: getBrowserTimeZone()
            };
            const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseSchedule/add`, payload, {
                headers: {
                    'token': accessToken
                }
            });
            if (response.data.code !== "200") {
                alert("Error publishing a course");
                console.log("🧾 response", response);
                return;
            }
        });
    } catch (error) {
        console.error("Error publishing a course:", error);
    }
};

export const getScheduleEvents = async (courseId, userId, accessToken) => {
    return deduplicateRequest(`schedule-events-${courseId}-${userId}`, async () => {
        const response = await axios.get(
          `${VITE_COURSE_API_DOMAIN}/courseSchedule/selectAll?courseId=${courseId}&professorId=${userId}`,
          { headers: { token: accessToken } }
        );
        if (response.data.code !== "200") {
          alert("Error fetching schedule events");
          return [];
        }
      
        const rawScheduleEvents = response.data.data;
      
        const normalizedScheduleEvents = rawScheduleEvents.map(event => {
          const { startTime, endTime, weekday } = event;
      
          // look up slot indices
          const startIdx = startTime ? timeSlots.indexOf(startTime) : null;
          const endIdx   = endTime ? timeSlots.indexOf(endTime) : null;
          const duration = (startIdx !== null && endIdx !== null && startIdx !== -1 && endIdx !== -1)
            ? endIdx - startIdx
            : null;
      
          return {
            ...event,
            dayIdx: weekday != null ? weekday - 1 : null, // weekday=1..5 → 0..4
            slotIdx: startIdx,
            duration,
            building: event.location.split(", ")[0],
            classRoom: event.location.split(", ")[1],
            dateStart: event.startDate,
            dateEnd: event.endDate
          };
        });

      
        return normalizedScheduleEvents;
    });
};

  export const handleScheduleEventDelete = async (initialScheduleEvents, token) => {
    const deletePromises = initialScheduleEvents
      .filter(event => event.id)
      .map(async (event) => {
        try {
          const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/courseSchedule/delete/${event.id}`, {
            headers: {
              'token': token
            }
          });
          if (response.data.code !== "200") {
            console.error(`❌ Failed to delete schedule event with id ${event.id}`);
          }
        } catch (error) {
          console.error(`⚠️ Error deleting schedule event with id ${event.id}:`, error);
        }
      });
    await Promise.all(deletePromises);
  };