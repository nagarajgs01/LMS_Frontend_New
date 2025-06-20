import React, { useState } from 'react';
import FileUpload from '../../dashboard/new-content/create-content/file-upload';
import styles from './styles.module.scss';

const Assignments = () => {
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [assignmentType, setAssignmentType] = useState('Homework');

    const assignmentTypes = [
        { name: 'Homework', color: '#22CCEE' },
        { name: 'Lab manual', color: '#2FB88F' },
        { name: 'Course Slides', color: '#E055E2' },
        { name: 'Term Project', color: '#FFE600' },
        { name: 'Textbook', color: '#F63D68' },
        { name: 'Course Notes', color: '#0000FF' },
        { name: 'Others', color: '#F27316' },
    ];

    const handleSelectType = (type) => {
        setAssignmentType(type);
        setIsDropdownOpen(false);
    };

    return (
        <div className={styles.assignmentsContainer}>
            <div className={styles.header}>
                <h3 className={styles.title}>Assignments</h3>
            </div>
            <div className={styles.assignmentDetails}>
                <div className={styles.detailItem}>
                    <span className={styles.label}>Type</span>
                    <div className={styles.value} onClick={() => setIsDropdownOpen(!isDropdownOpen)}>
                        <span className="text-[#2D3748]">{assignmentType}</span>
                        <img src="/icons/course/arrow-down_v4.png" alt="dropdown" />
                    </div>
                    {isDropdownOpen && (
                        <div className={styles.dropdown}>
                            {assignmentTypes.map((type) => (
                                <div key={type.name} className={styles.dropdownItem} onClick={() => handleSelectType(type.name)}>
                                    <span className={styles.dropdownColor} style={{ backgroundColor: type.color }}></span>
                                    <span>{type.name}</span>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
                <div className={styles.detailItem}>
                    <span className={styles.label}>Date</span>
                    <span className="text-[#2D3748]">Thu May 15th · 1:00 AM</span>
                </div>
            </div>
            <div className={styles.uploadWrapper}>
                <span className={`${styles.label} mb-1`}>Upload files</span>
                <div className={styles.fileInfoText}>Max file size is 20MB. Supported file types are .pdf/ .doc/ .jpg/ .png/ .xls</div>
                <div className={styles.fileUploadBox}>
                    <FileUpload />
                </div>
            </div>
        </div>
    );
};

export default Assignments; 