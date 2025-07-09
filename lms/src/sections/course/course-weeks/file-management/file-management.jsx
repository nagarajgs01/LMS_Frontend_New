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
  // Fetch files from API
  useEffect(() => {
    setLoading(true);
    if (courseId) {
      // Fetch files for a specific course
      axios
        // .get(`${API_DOMAIN}/diskFiles/selectById/${courseId}`)
        .get(`${API_DOMAIN}/diskFiles/selectAll`, { headers: {
          'token': `${user.accessToken}`
        }})
        .then((res) => {

          console.log("result", res);
          // API returns a single file object or null, so wrap in array if needed
          // const fileData = res.data.data ? [res.data.data] : [];
          const fileData = res.data.data ? res.data.data : [];
          setFiles(fileData);
          setLoading(false);
        })
        .catch(() => {
          setFiles([]);
          setLoading(false);
        });
    } else {
      // Fallback: fetch all files (with filter/search)
      const params = {};
      if (filter !== "All File") params.category = filter;
      if (search) params.name = search;
      axios
        .get(`${API_DOMAIN}/diskFiles/selectAll`, { params, headers: {
          'token': `${user.accessToken}`
        }})
        .then((res) => {
          const fileArray = Array.isArray(res.data.data) ? res.data.data : [];
          setFiles(fileArray);
          setLoading(false);
        })
        .catch(() => {
          setFiles([]);
          setLoading(false);
        });
    }
  }, [courseId, filter, search]);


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
            paginatedFiles.map((file) => (
              <tr key={file.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selected.some(item => item.id === file.id)}
                    onChange={() => handleSelect(file.id, file.path)}
                  />
                </td>
                {/* <td className={styles.fileNameCell}>
                  {file.name.length > 40 ? (
                    <>
                      {file.name.slice(0, 40)}-
                      <br />
                      {file.name.slice(40)}
                    </>
                  ) : (
                    file.name
                  )}
                </td> */}
                <td>{file.name}</td>
                <td>
                  <span style={{ color: FILE_TYPES.find(t => t.label === file.category)?.color || '#64748B', fontWeight: 700 }}>
                    &#9679;
                  </span> {file.category}
                </td>
                <td>{file.courseName}</td>
                <td>{file.createTime ? new Date(file.createTime).toLocaleDateString() : ''}</td>
                <td>{file.size ? Math.round(file.size) : '--'}</td>
                <td>...</td>
              </tr>
            ))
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
      {/* <div className={styles.pagination}>
        <span>Showing {files.length} of 1,473</span>
        <div className={styles.paginationControls}>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>&lt;</button>
          <span>{page}</span>
          <button onClick={() => setPage(page + 1)}>&gt;</button>
        </div>
        <span>Lines per page: 7/12</span>
      </div> */}
    </div>
    </>
  );
};

export default CourseFileManagement; 