import React, { useEffect, useState } from "react";
import axios from "axios";
import styles from "./file-management.module.scss";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";

const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;

const FILE_TYPES = [
  { label: "Homework", color: "#22CCEE" },
  { label: "Lab manual", color: "#2FB88F" },
  { label: "Course Slides", color: "#E055E2" },
  { label: "Term Project", color: "#FFE600" },
  { label: "Textbook", color: "#F63D68" },
  { label: "Course Notes", color: "#0000FF" },
  { label: "Others", color: "#F27316" },
];

const CourseFileManagement = () => {
  const navigate = useNavigate();
  const { courseId } = useParams();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All File");
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [selected, setSelected] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const { user } = useAuth();
  const [expandedRowId, setExpandedRowId] = useState(null);
  const [expandedGrade, setExpandedGrade] = useState(null);
  const [expandedLoading, setExpandedLoading] = useState(false);
  const [expandedError, setExpandedError] = useState("");
  const [assignments, setAssignments] = useState([]);

  // Fetch assignments for the course
  useEffect(() => {
    if (!courseId) return;
    console.log('API_DOMAIN:', API_DOMAIN);
    console.log('Full URL:', `${API_DOMAIN}/assignment/selectByCourseId/${courseId}`);
    axios
      .get(`${API_DOMAIN}/assignment/selectByCourseId/${courseId}`, {
        headers: { 
          token: `${user.accessToken}`,
          'X-Timezone': 'America/Los_Angeles'
        }
      })
      .then((res) => {
        console.log('Success:', res.data);
        setAssignments(Array.isArray(res.data.data) ? res.data.data : []);
      })
      .catch((error) => {
        console.error('Error:', error);
        setAssignments([]);
      });
  }, [courseId, user.accessToken]);

  // Use assignments as the data source for the table
  useEffect(() => {
    setLoading(true);
    let filtered = assignments;
    if (filter !== "All File") filtered = filtered.filter(a => a.category === filter);
    if (search) filtered = filtered.filter(a => a.title.toLowerCase().includes(search.toLowerCase()));
    setFiles(filtered);
    setLoading(false);
  }, [assignments, filter, search]);


  // pagination
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedFiles = files.slice(startIndex, endIndex);
  const totalPages = Math.ceil(files.length / itemsPerPage);

  // Handle select all
  useEffect(() => {
    if (selectAll) {
      setSelected(files.map(file => ({
        id: file.id,
        filePath: file.filePath
      })));
    } else {
      setSelected([]);
    }
  }, [selectAll, files]);


  // Toggle selection of a single file
  const handleSelect = (id, filePath) => {
    setSelected((prev) => {
      const exists = prev.some(item => item.id === id);
      if (exists) {
        return prev.filter(item => item.id !== id);
      } else {
        return [...prev, { id, filePath }];
      }
    });
  };

  const downloadFileFunction = async (filePath) => {
    try {
      const response = await axios.get(`${API_DOMAIN}/common/readFile/`, {
        params: { filePath },
        responseType: "arraybuffer"
      });
  
      const fileExtension = filePath.split(".").pop().toLowerCase();
      const mimeType =
        fileExtension === "pdf"
          ? "application/pdf"
          : fileExtension === "png"
          ? "image/png"
          : "application/octet-stream";
  
      const blob = new Blob([response.data], { type: mimeType });
      const fileURL = URL.createObjectURL(blob);
  
      const a = document.createElement("a");
      a.href = fileURL;
      a.download = filePath.split("/").pop(); // Filename
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(fileURL);
    } catch (e) {
      console.error(`Error downloading file ${filePath}:`, e);
    }
  };
  
  // file can be:
  // - null
  // - a single object: { id, filePath }
  // - an array of such objects
  const downloadFiles = async (file = null) => {
    if (!file) return;
  
    if (Array.isArray(file)) {
      for (const f of file) {
        await downloadFileFunction(f.filePath);
      }
    } else {
      await downloadFileFunction(file.filePath);
    }
  };

  const handleDownload = () => {
    downloadFiles(selected);
  };

  const handleRowClick = async (file) => {
    if (expandedRowId === file.id) {
      setExpandedRowId(null);
      return;
    }
    setExpandedRowId(file.id);
    setExpandedGrade(null);
    setExpandedError("");
    setExpandedLoading(true);
    try {
      // Find assignment for this file (by name or id, adjust as needed)
      const assignment = assignments.find(a => a.title === file.name || a.id === file.assignmentId);
      if (!assignment) {
        setExpandedGrade("No assignment info");
        setExpandedLoading(false);
        return;
      }
      if (!assignment.gradePublish) {
        setExpandedGrade("Grade not posted");
        setExpandedLoading(false);
        return;
      }
      // Use file.id as the submission id for selectById
      const res = await axios.get(`${API_DOMAIN}/assignmentSubmission/selectById/${file.id}`, {
        headers: { token: `${user.accessToken}` }
      });
      const data = res.data.data;
      setExpandedGrade(data?.grade ?? "No grade found");
    } catch (e) {
      setExpandedError("Failed to fetch grade");
    } finally {
      setExpandedLoading(false);
    }
  };

  // Table rendering
  return (
    <>
    {/* Header */}
    <div className="w-full flex items-center justify-between px-6 py-3">
      {/* Back Button */}
      <button className="cursor-pointer hover:opacity-70 transition-opacity duration-300" onClick={() => navigate(-1)}>
          <img src="/icons/course/arrow-left-v2.png" alt="arrow-left" />
      </button>

      {/* Download Button */}
      <button className="bg-[rgba(86,111,232,1)] cursor-pointer hover:bg-[rgba(86,111,232,0.8)] text-white text-sm px-4 py-2 rounded-xl transition flex items-center gap-1"
        onClick={handleDownload}
      >
          Download
      </button>
    </div>
    <div className={styles.horizontalDivider}></div>
    <div className={styles.wrapper}>
      <div className={styles.header}>
        <input
          className={styles.search}
          type="text"
          placeholder="What do you want to learn?"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className={styles.filterDropdown}>
          <button 
            className={`${styles.filterButton} ${isFilterOpen ? styles.active : ''}`}
            onClick={() => setIsFilterOpen(!isFilterOpen)}
          >
            {filter}
          </button>
          {isFilterOpen && (
            <div className={styles.filterMenu}>
              <div onClick={() => {
                setFilter("All File");
                setIsFilterOpen(false);
              }}>All File</div>
              {FILE_TYPES.map((type) => (
                <div 
                  key={type.label} 
                  onClick={() => {
                    setFilter(type.label);
                    setIsFilterOpen(false);
                  }}
                >
                  <span style={{ color: type.color, fontWeight: 700 }}>&#9679;</span> {type.label}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      <table className={styles.table}>
        <thead>
          <tr>
            <th>
              <input
                type="checkbox"
                checked={selectAll}
                onChange={() => setSelectAll((prev) => !prev)}
              />
            </th>
            <th>File Name</th>
            <th>Type</th>
            <th>Course Title</th>
            <th>Upload Time</th>
            <th>Download</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr><td colSpan={7}>Loading...</td></tr>
          ) : files.length === 0 ? (
            <tr><td colSpan={7}>No files found.</td></tr>
          ) : (
            paginatedFiles.flatMap((file) => [
              <tr key={file.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selected.some(item => item.id === file.id)}
                    onChange={() => handleSelect(file.id, file.filePath)} // filePath may not exist, adapt if needed
                  />
                </td>
                <td
                  style={{ cursor: "pointer", color: "#222", fontWeight: 500 }}
                  onClick={() => handleRowClick(file)}
                >
                  {file.title}
                </td>
                <td>
                  <span style={{ color: FILE_TYPES.find(t => t.label === file.category)?.color || '#64748B', fontWeight: 700 }}>
                    &#9679;
                  </span> {file.category}
                </td>
                <td>{file.courseName || ''}</td>
                <td>{file.start ? new Date(file.start).toLocaleDateString() : (file.due ? new Date(file.due).toLocaleDateString() : '')}</td>
                <td>--</td>
                <td>...</td>
              </tr>,
              expandedRowId === file.id && (
                <tr key={file.id + "-expanded"}>
                  <td colSpan={7} style={{ background: "#F5F6FA", color: "#222", padding: 0 }}>
                    <div style={{ padding: "18px 28px", borderRadius: "0 0 10px 10px", minHeight: 40 }}>
                      <div style={{ fontWeight: 600, fontSize: 16, marginBottom: 6, color: '#444' }}>Score Details</div>
                      {expandedLoading ? (
                        <p style={{ fontSize: 14, margin: 0 }}>Loading...</p>
                      ) : expandedError ? (
                        <p style={{ color: '#f55', fontSize: 16, fontWeight: 500, margin: 0 }}>{expandedError}</p>
                      ) : (
                        <div style={{ fontSize: 18, fontWeight: 500, margin: 0, color: '#222' }}>
                          {expandedGrade}
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              )
            ])
          )}
        </tbody>
      </table>
      <div className={styles.paginationContainer}>
                <img
                    className={styles.arrowLeftIcon}
                    src="/icons/course/arrow-left.png"
                    alt="arrow-left"
                    onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                />
                {[...Array(totalPages)].map((_, i) => (
                    <span
                    key={i}
                    className={`${styles.paginationNumber} ${currentPage === i + 1 ? styles.active : ""}`}
                    onClick={() => setCurrentPage(i + 1)}
                    >
                    {i + 1}
                    </span>
                ))}
                <img
                    className={styles.arrowRightIcon}
                    src="/icons/course/arrow-right_v2.png"
                    alt="arrow-right"
                    onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                />
                <span className={styles.linesPerPage}>Lines per page</span>
                <div className={styles.linesPerPageContainer}>
                    <select
                    value={itemsPerPage}
                    onChange={(e) => {
                        setItemsPerPage(Number(e.target.value));
                        setCurrentPage(1); // Reset to page 1 on change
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
    </div>
    </>
  );
};

export default CourseFileManagement; 