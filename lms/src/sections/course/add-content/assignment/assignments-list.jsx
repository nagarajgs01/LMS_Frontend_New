import React, { useState, useEffect } from 'react';
import styles from './styles.module.scss';
import modalStyles from '../course-contentModal/modal.module.scss';
import AssignmentModal from './assignmentModule';
// import Assignments from './assignments';

// const AssignmentModal2 = ({ isOpen, onClose, onSave, groups }) => {
//     const [fields, setFields] = useState({
//         title: '',
//         dueTime: '',
//         submitted: '',
//         description: '',
//         file: null,
//     });
//     const [edit, setEdit] = useState({
//         title: false,
//         dueTime: false,
//         submitted: false,
//         description: false,
//     });
//     const handleFieldChange = (field, value) => {
//         setFields(prev => ({ ...prev, [field]: value }));
//     };
//     const handleSave = () => {
//         if (onSave) onSave(fields);
//         onClose();
//     };
//     if (!isOpen) return null;
//     return (
//         <div className={modalStyles.modalBackdrop} onClick={onClose}>
//             <div
//                 className={modalStyles.modalContent}
//                 style={{ minWidth: 500, maxWidth: 600, padding: '2.5rem 2.5rem 2rem 2.5rem', borderRadius: '1.25rem' }}
//                 onClick={e => e.stopPropagation()}
//             >
//                 {/* Static header */}
//                 <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#222', marginBottom: '0.5rem', letterSpacing: '-1px' }}>Assignments</div>
//                 <div style={{ marginBottom: '2.5rem' }}>
//                     {/* Editable Assignment Name, lighter grey when not editing and empty */}
//                     {edit.title ? (
//                         <input
//                             autoFocus
//                             className={modalStyles.titleInput}
//                             style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 0, width: '100%', color: '#222' }}
//                             value={fields.title}
//                             onChange={e => handleFieldChange('title', e.target.value)}
//                             onBlur={() => setEdit(prev => ({ ...prev, title: false }))}
//                             placeholder="Enter assignment name"
//                         />
//                     ) : (
//                         <h2
//                             style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 0, cursor: 'pointer', color: fields.title ? '#222' : '#A0AEC0', transition: 'color 0.2s' }}
//                             onClick={() => setEdit(prev => ({ ...prev, title: true }))}
//                         >
//                             {fields.title || 'Enter assignment name'}
//                         </h2>
//                     )}
//                     {/* Due time and Submitted stacked vertically */}
//                     <div style={{ margin: '1.5rem 0 0.5rem 0', display: 'flex', flexDirection: 'column', gap: '1.2rem', color: '#A0AEC0', fontWeight: 500, fontSize: '1.1rem' }}>
//                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
//                             <span>○ Due time</span>
//                             {edit.dueTime ? (
//                                 <input
//                                     autoFocus
//                                     style={{ color: '#2D3748', fontWeight: 500, fontSize: '1.1rem', border: 'none', borderBottom: '1px solid #CBD5E0', background: 'transparent', outline: 'none', minWidth: 80 }}
//                                     value={fields.dueTime}
//                                     onChange={e => handleFieldChange('dueTime', e.target.value)}
//                                     onBlur={() => setEdit(prev => ({ ...prev, dueTime: false }))}
//                                     placeholder="Empty"
//                                 />
//                             ) : (
//                                 <span style={{ color: '#CBD5E0', cursor: 'pointer' }} onClick={() => setEdit(prev => ({ ...prev, dueTime: true }))}>
//                                     {fields.dueTime || 'Empty'}
//                                 </span>
//                             )}
//                         </div>
//                         <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
//                             <span>○ Submitted</span>
//                             {edit.submitted ? (
//                                 <input
//                                     autoFocus
//                                     style={{ color: '#2D3748', fontWeight: 500, fontSize: '1.1rem', border: 'none', borderBottom: '1px solid #CBD5E0', background: 'transparent', outline: 'none', minWidth: 80 }}
//                                     value={fields.submitted}
//                                     onChange={e => handleFieldChange('submitted', e.target.value)}
//                                     onBlur={() => setEdit(prev => ({ ...prev, submitted: false }))}
//                                     placeholder="Empty"
//                                 />
//                             ) : (
//                                 <span style={{ color: '#CBD5E0', cursor: 'pointer' }} onClick={() => setEdit(prev => ({ ...prev, submitted: true }))}>
//                                     {fields.submitted || 'Empty'}
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                     {/* Divider */}
//                     <div style={{ borderBottom: '1px solid #E2E8F0', margin: '1.2rem 0' }} />
//                     {/* Editable Description/AI field */}
//                     <div style={{ marginBottom: '1.5rem' }}>
//                         {edit.description ? (
//                             <textarea
//                                 autoFocus
//                                 style={{ width: '100%', minHeight: 40, fontSize: '1.1rem', color: '#2D3748', border: 'none', background: 'transparent', outline: 'none', resize: 'vertical' }}
//                                 value={fields.description}
//                                 onChange={e => handleFieldChange('description', e.target.value)}
//                                 onBlur={() => setEdit(prev => ({ ...prev, description: false }))}
//                                 placeholder="Write, press 'space' for AI, / for commands."
//                             />
//                         ) : (
//                             <span style={{ color: '#A0AEC0', fontSize: '1.1rem', cursor: 'pointer' }} onClick={() => setEdit(prev => ({ ...prev, description: true }))}>
//                                 {fields.description || "✎ Write, press 'space' for AI, / for commands."}
//                             </span>
//                         )}
//                     </div>
//                     {/* File upload, smaller, with extra margin above */}
//                     {/* <Assignments
//                         value={fields}
//                         onChange={f => setFields(prev => ({ ...prev, file: f.file }))}
//                         file={fields.file}
//                         setFile={file => setFields(prev => ({ ...prev, file }))}
//                         fileUploadBoxStyle={{ height: 60, fontSize: '0.95rem', marginTop: '1.5rem' }}
//                     /> */}
//                 </div>
//                 <div className={modalStyles.modalFooter}>
//                     <button className={modalStyles.publishButtonDraft} onClick={onClose}>Cancel</button>
//                     <button className={modalStyles.publishButton} onClick={handleSave}>Verify</button>
//                 </div>
//             </div>
//         </div>
//     );
// };

const AssignmentsList = ({ groups = [], value = [], onChange }) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(null);

    // const initialDetails = activeIndex !== null
    // ? assignments[activeIndex]
    // : { title: '', dueTime: '', type: 'assignment', contents: [] };

    const [initialDetails, setInitialDetails] = useState({ title: '', dueTime: '', type: 'assignment', contents: [] });

    useEffect(() => {
        setInitialDetails(activeIndex !== null
            ? assignments[activeIndex]
            : { title: '', dueTime: '', type: 'assignment', contents: [] });
    }, [activeIndex]);

    const update = (next) => {
        setAssignments(next);
        onChange && onChange(next);
    };

    const openModal = () => {
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const handleModalSave = (assignment) => {
        // console.log(assignment); 
        if (!assignment) return;
        if (activeIndex === null) {
          // add new assignment
          update([...assignments, { ...assignment, id: Date.now() }]);
        } else {
          // edit existing assignment
          const updatedAssignments = [...assignments];
          updatedAssignments[activeIndex] = {
            ...updatedAssignments[activeIndex],
            ...assignment
          };
          update(updatedAssignments);
        }
        // reset index after saving
        setActiveIndex(null);
      };

    // const removeAssignment = (id) => {
    //     update(assignments.filter(a => a.id !== id));
    // };

    const getBadgeColor = (type) => {
        switch (type) {
          case 'Assignments':
            return 'bg-sky-400';
          case 'In Class ICE':
            return 'bg-green-500'; // or conditionally 'orange'/'red'
          default:
            return 'bg-gray-400';
        }
      };

    const handleAddNewAssignment = () => {
        setActiveIndex(null);
        setInitialDetails({ title: '', dueTime: '', type: 'assignment', contents: [] });
        setTimeout(() => {
            openModal();
        }, 0);
    };

    return (
        <div className={`${styles.card} ${assignments.length === 0 ? 'hover:bg-gray-50' : ''}`}>
            <div className={styles.sectionHeaderRow}>
                <h3>Assignments</h3>
                <button
                    type="button"
                    className={styles.lightActionBtn}
                    onClick={() => {
                        handleAddNewAssignment();
                    }}
                    title={groups.length === 0 ? 'Create a group first' : 'Add assignment'}
                >
                    Add new
                </button>
            </div>
            {assignments.length === 0 && (
                <div className={styles.dashedPlaceholder} onClick={openModal}>
                    <div className={styles.placeholderInner}>
                        <div className={styles.plusCircle}>+</div>
                        <span>{'Adding New Content'}</span>
                    </div>
                </div>
            )}
            <div className="flex flex-col gap-2">
                {assignments.map((a, index) => (
                <div
                    key={a.id}
                    className="flex items-center justify-between  px-4 py-2 rounded-md shadow-sm hover:bg-gray-50 cursor-pointer"
                    onClick={() => {
                        setActiveIndex(index);
                        openModal();
                    }}
                >
                    <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 text-xs font-semibold rounded-full text-white ${getBadgeColor(a.type)}`}>
                        {a.type}
                    </span>
                    <span className="text-sm text-gray-800">
                        {a.weekLabel ? `(${a.weekLabel}) ` : ''}{a.title}
                    </span>
                    </div>
                    <button className="text-gray-400 hover:text-gray-600">
                    <img src="/icons/course/more.png" alt="more" />
                    </button>
                </div>
                ))}
            </div>
            <AssignmentModal isOpen={isModalOpen} onClose={closeModal} onSave={handleModalSave} initialDetails={initialDetails} isCourseInfo={false} />
        </div>
    );
};

export default AssignmentsList;