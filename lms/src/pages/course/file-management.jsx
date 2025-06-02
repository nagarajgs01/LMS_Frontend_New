import React, { useEffect, useState } from "react";
import axios from "axios";
import styles from "./file-management.module.scss";
import { useParams } from "react-router-dom";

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
  const { courseId } = useParams();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All File");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [selectAll, setSelectAll] = useState(false);

  // Fetch files from API
  useEffect(() => {
    setLoading(true);
    if (courseId) {
      // Fetch files for a specific course
      axios
        .get(`${API_DOMAIN}/diskFiles/selectById/${courseId}`)
        .then((res) => {
          // API returns a single file object or null, so wrap in array if needed
          const fileData = res.data.data ? [res.data.data] : [];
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
        .get(`${API_DOMAIN}/diskFiles/selectAll`, { params })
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

  // Handle select all
  useEffect(() => {
    if (selectAll) {
      setSelected(files.map((file) => file.id));
    } else {
      setSelected([]);
    }
  }, [selectAll, files]);

  const handleSelect = (id) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((sid) => sid !== id) : [...prev, id]
    );
  };

  // Table rendering
  return (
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
          <button className={styles.filterButton}>{filter}</button>
          <div className={styles.filterMenu}>
            <div onClick={() => setFilter("All File")}>All File</div>
            {FILE_TYPES.map((type) => (
              <div key={type.label} onClick={() => setFilter(type.label)}>
                <span style={{ color: type.color, fontWeight: 700 }}>&#9679;</span> {type.label}
              </div>
            ))}
          </div>
        </div>
        <button className={styles.downloadButton}>Download</button>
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
            files.map((file) => (
              <tr key={file.id}>
                <td>
                  <input
                    type="checkbox"
                    checked={selected.includes(file.id)}
                    onChange={() => handleSelect(file.id)}
                  />
                </td>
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
      <div className={styles.pagination}>
        <span>Showing {files.length} of 1,473</span>
        <div className={styles.paginationControls}>
          <button disabled={page === 1} onClick={() => setPage(page - 1)}>&lt;</button>
          <span>{page}</span>
          <button onClick={() => setPage(page + 1)}>&gt;</button>
        </div>
        <span>Lines per page: 7/12</span>
      </div>
    </div>
  );
};

export default CourseFileManagement; 