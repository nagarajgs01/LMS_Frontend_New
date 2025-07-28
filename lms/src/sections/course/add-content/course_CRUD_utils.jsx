import axios from 'axios';
import fetchFileById from "../../../utils/getFileUsingFileId";

const VITE_COURSE_API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;

export const normalizeCourseContentItems = async (items, token) => {
    const sortedItems = [...items].sort((a, b) => a.orderIndex - b.orderIndex);
  
    const simplified = await Promise.all(
      sortedItems.map(async (item) => {
        if (item.type === "file") {
          const result = await fetchFileById(item.fileId, token);
          if (!result) {
            return {
              type: "file",
              id: item.id,
              content: null,
            };
          }
  
          const { meta, file } = result;
  
          if (meta.category === "image") {
            const base64 = await blobToBase64(file);
            return {
              type: "image",
              id: item.id,
              content: file,
              src: base64,
            };
          }
  
          if (meta.category === "file") {
            return {
              type: "file",
              id: item.id,
              content: file,
              name: meta.name,
              size: meta.size,
              mime: meta.type,
            };
          }
  
          return {
            type: meta.category ?? "file",
            id: item.id,
            content: file,
          };
        }
  
        return {
          type: item.type,
          id: item.id,
          content: item.content,
        };
      })
    );
  
    return simplified;
  };

export const getCourseInfo = async (courseId, token) => {
    try {
        const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/course/selectById/${courseId}`, {
            headers: {
                'token': token
            }
        });
        if (response.data.code !== "200") {
            alert("Error fetching course info");
            return;
        }
        const responseData = response.data.data;
        return responseData;
    } catch (error) {
        console.error("Error fetching course info:", error);
    }
}

export const getCourseDetails = async (courseId, token) => {
    try {
        const response = await axios.get(`${VITE_COURSE_API_DOMAIN}/courseContent/selectByCourseIdWithItems/${courseId}`, {
            headers: {
                'token': token
            }
        });
        console.log(response);
        if (response.data.code !== "200") {
            alert("Error fetching course details");
            return;
        }
        return response.data.data;
    } catch (error) {
        console.error("Error fetching course details:", error);
    }
}

export const getCourseContentInfo = async (courseId, token) => {
    const API_DOMAIN = import.meta.env.VITE_COURSE_API_DOMAIN_NAME;
  
    try {
      const response = await axios.get(`${API_DOMAIN}/courseContentItem/selectCourseInfo/${courseId}`, {
        headers: { token },
      });
  
      if (response.data.code !== "200") {
        alert("Error fetching course content info");
        return [];
      }
  
      const responseData = response.data.data;
      const simplifiedContents = await normalizeCourseContentItems(responseData, token);
      return simplifiedContents;
  
    } catch (error) {
      console.error("Error fetching course content info:", error);
      return [];
    }
  };

export const handleCourseAdd = async (courseInfo, token) => {
    try {
        const payload = {
            name: courseInfo.name,
            courseCode: courseInfo.courseCode,
            teacherId: courseInfo.teacherId,
            school: courseInfo.school,
            semester: courseInfo.semester,
            teacherName: courseInfo.teacherName,
            teacherPhone: courseInfo.teacherPhone,
            teacherEmail: courseInfo.teacherEmail,
            title: courseInfo.title
        };
        const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/course/add`, payload, {
            headers: {
                'token': token
            }
        });
        return response;
    } catch (error) {
        console.error("Error publishing a course:", error);
    }

}

export const handleCourseEdit = async (courseId, courseInfo, token) => {
  try {
      const payload = {
          name: courseInfo.name,
          courseCode: courseInfo.courseCode,
          teacherId: courseInfo.teacherId,
          school: courseInfo.school,
          semester: courseInfo.semester,
          teacherName: courseInfo.teacherName,
          teacherPhone: courseInfo.teacherPhone,
          teacherEmail: courseInfo.teacherEmail,
          title: courseInfo.title,
          id: courseId
      }
      const response = await axios.put(`${VITE_COURSE_API_DOMAIN}/course/update`, payload, {
          headers: {
              'token': token
          }
      });
      console.log(response);
      if (response.data.code !== "200") {
          alert("Error editing course");
          return;
      }
      return response;
  } catch (error) {
      console.error("Error editing course:", error);
  }
}

export const handleCourseContentDelete = async (initialCourseContents, token) => {
  console.log("🧾 initialCourseContents", initialCourseContents);
  const deletePromises = initialCourseContents
    .filter(content => content.id)
    .map(async (content) => {
      try {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/courseContent/delete/${content.id}`, {
          headers: {
            'token': token,
          },
        });

        if (response.data.code !== "200") {
          console.error(`❌ Failed to delete content with id ${content.id}`);
        } else {
          console.log(`✅ Successfully deleted content with id ${content.id}`);
        }
      } catch (error) {
        console.error(`⚠️ Error deleting content with id ${content.id}:`, error);
      }
    });

  await Promise.all(deletePromises);
};

export const handleCourseInfoContentDelete = async (contents, token) => {
  const deletePromises = contents
    .filter(content => content.id)
    .map(async (content) => {
      try {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/courseContentItem/delete/${content.id}`, {
          headers: {
            'token': token
          }
        });

        if (response.data.code !== "200") {
          console.error(`❌ Failed to delete content with id ${content.id}`);
        } else {
          console.log(`✅ Successfully deleted content with id ${content.id}`);
        }
      } catch (error) {
        console.error(`⚠️ Error deleting content with id ${content.id}:`, error);
      }
    });

  await Promise.all(deletePromises);
}

export const handleAssignmentDelete = async (initialAssignmentsList, token) => {
  console.log("🧾 initialAssignmentsList", initialAssignmentsList);
  const deletePromises = initialAssignmentsList
    .filter(assignment => assignment.id)
    .map(async (assignment) => {
      try {
        const response = await axios.delete(`${VITE_COURSE_API_DOMAIN}/assignment/delete/${assignment.id}`, {
          headers: {
            'token': token
          }
        });
        console.log("🧾 response", response);
        if (response.data.code !== "200") {
          console.error(`❌ Failed to delete assignment with id ${assignment.id}`);
        } else {
          console.log(`✅ Successfully deleted assignment with id ${assignment.id}`);
        }
      } catch (error) {
        console.error(`⚠️ Error deleting assignment with id ${assignment.id}:`, error);
      }
    });

  await Promise.all(deletePromises);
}
  

// handle add a course details (title, name, description, etc)
export const handleContentAdd = async (courseId, description, name, title, orderIndex, token) => {
  try {
      const payload = {
          courseId: courseId,
          description: description,
          name: name,
          title: title,
          orderIndex: orderIndex
      }
      const response = await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContent/add`, payload, {
          headers: {
              'token': token
          }
      });
      return response;
  } catch (error) {
      console.error("Error adding a course content:", error);
  }
}

// export const handleCourseContentEdit = async (courseId, courseContentId, contents, userId, token) => {
  
// }

export const handleCourseContentUpload = async (courseId, contents, userId, token) => {
    contents.forEach(async (block, index) => {
      if (["image", "video", "file"].includes(block.type)) {
        // file upload 
        const formData = new FormData();
        formData.append("file", block.content);
        formData.append("category", block.type);
        formData.append("courseId", courseId);
        formData.append("userId", userId);
        formData.append("isCourseInfo", 1);
        formData.append("analysis", 0);
        formData.append("orderIndex", index);
  
        try {
          const response = await axios.post(
            `${VITE_COURSE_API_DOMAIN}/courseContentItem/addWithFile`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
                token: token,
              },
            }
          );
          if (response.data.code !== "200") {
            alert("Error uploading file content");
            console.log("🧾 block", block);
            console.log("🧾 response", response);
            return;
          }
          console.log(`✅ Uploaded file content: ${block.type}`);
        } catch (error) {
          console.error("❌ Error uploading file content:", error);
        }
      } else {
        // text upload
        const payload = {
          courseId: courseId,
          folderId: null,
          type: block.type,
          fileId: null,
          content: block.content,
          uploadedBy: 10,
          isCourseInfo: 1,
          orderIndex: index,
        };
  
        try {
          const response = await axios.post(
            `${VITE_COURSE_API_DOMAIN}/courseContentItem/add`,
            payload,
            {
              headers: {
                token: token,
              },
            }
          );
          if (response.data.code !== "200") {
            alert("Error uploading text content");
            console.log("🧾 block", block);
            console.log("🧾 response", response);
            return;
          }
          console.log(`✅ Uploaded text content: ${block.type}`);
        } catch (error) {
          console.error("❌ Error uploading text content:", error);
        }
      }
    });
};

// handle upload course details content
export const handleCourseDetailsContentUpload = async (courseId, courseContentId, contents, userId, token) => {
    contents.forEach(async (block, index) => {
      if (["image", "video", "file"].includes(block.type)) {
        // file upload 
        const formData = new FormData();
        formData.append("file", block.content);
        formData.append("folderId", courseContentId);
        formData.append("category", block.type);
        formData.append("courseId", courseId);
        formData.append("userId", userId);
        formData.append("isCourseInfo", 0);
        formData.append("analysis", 0);
        formData.append("orderIndex", index);
  
        try {
          const response = await axios.post(
            `${VITE_COURSE_API_DOMAIN}/courseContentItem/addWithFile`,
            formData,
            {
              headers: {
                "Content-Type": "multipart/form-data",
                token: token,
              },
            }
          );
          if (response.data.code !== "200") {
            alert("Error uploading file content");
            console.log("🧾 block", block);
            console.log("🧾 response", response);
            return;
          }
          console.log(`✅ Uploaded file content: ${block.type}`);
        } catch (error) {
          console.error("❌ Error uploading file content:", error);
        }
      } else {
        // text upload
        const payload = {
          courseId: courseId,
          folderId: courseContentId,
          type: block.type,
          fileId: null,
          content: block.content,
          uploadedBy: 10,
          isCourseInfo: 0,
          orderIndex: index,
        };
  
        try {
          const response = await axios.post(
            `${VITE_COURSE_API_DOMAIN}/courseContentItem/add`,
            payload,
            {
              headers: {
                token: token,
              },
            }
          );
          if (response.data.code !== "200") {
            alert("Error uploading text content");
            console.log("🧾 block", block);
            console.log("🧾 response", response);
            return;
          }
          console.log(`✅ Uploaded text content: ${block.type}`);
        } catch (error) {
          console.error("❌ Error uploading text content:", error);
        }
      }
    });
};


// export const handleCourseContentEdit = async (courseId, current, original, userId, token) => {
//     const toUpdate = current.filter(c => c.id && original.some(o => o.id === c.id));
//     const toCreate = current.filter(c => !c.id);
//     const toDelete = original.filter(o => !current.some(c => c.id === o.id));
  
//     try {
//       // 1. request to update the course content
//       for (let content of toUpdate) {
//         const formData = new FormData();
//         formData.append("id", content.id);
//         formData.append("courseId", courseId);
//         formData.append("type", content.type);
//         formData.append("content", content.type === "file" ? content.content : content.content); // File or string
//         formData.append("uploadedBy", 10);
//         formData.append("isCourseInfo", 1);
  
//         await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContentItem/update`, formData, {
//           headers: { token },
//         });
//       }
  
//       // 2. request to create the new course content
//       for (let [index, content] of toCreate.entries()) {
//         const formData = new FormData();
//         formData.append("courseId", courseId);
//         formData.append("type", content.type);
//         formData.append("content", content.type === "file" ? content.content : content.content);
//         formData.append("orderIndex", index);
//         formData.append("uploadedBy", 10);
//         formData.append("isCourseInfo", 1);
  
//         await axios.post(`${VITE_COURSE_API_DOMAIN}/courseContentItem/add`, formData, {
//           headers: { token },
//         });
//       }
  
//       return true;
  
//     } catch (err) {
//       console.error("Error editing course contents:", err);
//       return false;
//     }
//   };

export const blobToBase64 = (blob) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result); // result is a base64 data URL
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
};


    // const resize = () => {
    //     const el = textareaRef.current;
    //     if (el && el.value !== "") {
    //         el.style.height = "auto";       // Reset height
    //         el.style.height = `${el.scrollHeight}px`; // Adjust to content
    //     } else {
    //         el.style.height = "30px";
    //     }
    // };

    // useEffect(() => {
    // if (currentDescription) resize();
    // }, [currentDescription]);


    // const updateCourseDetailContent = (index, field, value) => {
    //     const newDetails = [...courseDetails];
    //     newDetails[index].contents[0][field] = value;
    //     setCourseDetails(newDetails);
    // }