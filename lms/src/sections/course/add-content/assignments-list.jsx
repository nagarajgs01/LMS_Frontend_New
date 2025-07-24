import React, { useState } from 'react';
import styles from './styles.module.scss';
import modalStyles from './course-contentModal/modal.module.scss';
import Assignments from './assignments';

const AssignmentModal = ({ isOpen, onClose, onSave, groups }) => {
    const [fields, setFields] = useState({
        title: '',
        dueTime: '',
        submitted: '',
        description: '',
        file: null,
    });
    const [edit, setEdit] = useState({
        title: false,
        dueTime: false,
        submitted: false,
        description: false,
    });
    const handleFieldChange = (field, value) => {
        setFields(prev => ({ ...prev, [field]: value }));
    };
    const handleSave = () => {
        if (onSave) onSave(fields);
        onClose();
    };
    if (!isOpen) return null;
    return (
        <div className={modalStyles.modalBackdrop} onClick={onClose}>
            <div
                className={modalStyles.modalContent}
                style={{ minWidth: 500, maxWidth: 600, padding: '2.5rem 2.5rem 2rem 2.5rem', borderRadius: '1.25rem' }}
                onClick={e => e.stopPropagation()}
            >
                {/* Static header */}
                <div style={{ fontSize: '2.2rem', fontWeight: 700, color: '#222', marginBottom: '0.5rem', letterSpacing: '-1px' }}>Assignments</div>
                <div style={{ marginBottom: '2.5rem' }}>
                    {/* Editable Assignment Name, lighter grey when not editing and empty */}
                    {edit.title ? (
                        <input
                            autoFocus
                            className={modalStyles.titleInput}
                            style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 0, width: '100%', color: '#222' }}
                            value={fields.title}
                            onChange={e => handleFieldChange('title', e.target.value)}
                            onBlur={() => setEdit(prev => ({ ...prev, title: false }))}
                            placeholder="Enter assignment name"
                        />
                    ) : (
                        <h2
                            style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 0, cursor: 'pointer', color: fields.title ? '#222' : '#A0AEC0', transition: 'color 0.2s' }}
                            onClick={() => setEdit(prev => ({ ...prev, title: true }))}
                        >
                            {fields.title || 'Enter assignment name'}
                        </h2>
                    )}
                    {/* Due time and Submitted stacked vertically */}
                    <div style={{ margin: '1.5rem 0 0.5rem 0', display: 'flex', flexDirection: 'column', gap: '1.2rem', color: '#A0AEC0', fontWeight: 500, fontSize: '1.1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                            <span>○ Due time</span>
                            {edit.dueTime ? (
                                <input
                                    autoFocus
                                    style={{ color: '#2D3748', fontWeight: 500, fontSize: '1.1rem', border: 'none', borderBottom: '1px solid #CBD5E0', background: 'transparent', outline: 'none', minWidth: 80 }}
                                    value={fields.dueTime}
                                    onChange={e => handleFieldChange('dueTime', e.target.value)}
                                    onBlur={() => setEdit(prev => ({ ...prev, dueTime: false }))}
                                    placeholder="Empty"
                                />
                            ) : (
                                <span style={{ color: '#CBD5E0', cursor: 'pointer' }} onClick={() => setEdit(prev => ({ ...prev, dueTime: true }))}>
                                    {fields.dueTime || 'Empty'}
                                </span>
                            )}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.7rem' }}>
                            <span>○ Submitted</span>
                            {edit.submitted ? (
                                <input
                                    autoFocus
                                    style={{ color: '#2D3748', fontWeight: 500, fontSize: '1.1rem', border: 'none', borderBottom: '1px solid #CBD5E0', background: 'transparent', outline: 'none', minWidth: 80 }}
                                    value={fields.submitted}
                                    onChange={e => handleFieldChange('submitted', e.target.value)}
                                    onBlur={() => setEdit(prev => ({ ...prev, submitted: false }))}
                                    placeholder="Empty"
                                />
                            ) : (
                                <span style={{ color: '#CBD5E0', cursor: 'pointer' }} onClick={() => setEdit(prev => ({ ...prev, submitted: true }))}>
                                    {fields.submitted || 'Empty'}
                                </span>
                            )}
                        </div>
                    </div>
                    {/* Divider */}
                    <div style={{ borderBottom: '1px solid #E2E8F0', margin: '1.2rem 0' }} />
                    {/* Editable Description/AI field */}
                    <div style={{ marginBottom: '1.5rem' }}>
                        {edit.description ? (
                            <textarea
                                autoFocus
                                style={{ width: '100%', minHeight: 40, fontSize: '1.1rem', color: '#2D3748', border: 'none', background: 'transparent', outline: 'none', resize: 'vertical' }}
                                value={fields.description}
                                onChange={e => handleFieldChange('description', e.target.value)}
                                onBlur={() => setEdit(prev => ({ ...prev, description: false }))}
                                placeholder="Write, press 'space' for AI, / for commands."
                            />
                        ) : (
                            <span style={{ color: '#A0AEC0', fontSize: '1.1rem', cursor: 'pointer' }} onClick={() => setEdit(prev => ({ ...prev, description: true }))}>
                                {fields.description || "✎ Write, press 'space' for AI, / for commands."}
                            </span>
                        )}
                    </div>
                    {/* File upload, smaller, with extra margin above */}
                    <Assignments
                        value={fields}
                        onChange={f => setFields(prev => ({ ...prev, file: f.file }))}
                        file={fields.file}
                        setFile={file => setFields(prev => ({ ...prev, file }))}
                        fileUploadBoxStyle={{ height: 60, fontSize: '0.95rem', marginTop: '1.5rem' }}
                    />
                </div>
                <div className={modalStyles.modalFooter}>
                    <button className={modalStyles.publishButtonDraft} onClick={onClose}>Cancel</button>
                    <button className={modalStyles.publishButton} onClick={handleSave}>Verify</button>
                </div>
            </div>
        </div>
    );
};

const AssignmentsList = ({ groups = [], value = [], onChange }) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);
    const [isModalOpen, setIsModalOpen] = useState(false);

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
        if (assignment) update([...assignments, { ...assignment, id: Date.now() }]);
    };

    const removeAssignment = (id) => {
        update(assignments.filter(a => a.id !== id));
    };

    return (
        <div className={styles.card}>
            <div className={styles.sectionHeaderRow}>
                <h3>Assignments</h3>
                <button
                    type="button"
                    className={styles.lightActionBtn}
                    onClick={openModal}
                    disabled={groups.length === 0}
                    title={groups.length === 0 ? 'Create a group first' : 'Add assignment'}
                >
                    Add new
                </button>
            </div>
            {assignments.length === 0 && (
                <div className={styles.dashedPlaceholder} onClick={groups.length ? openModal : undefined}>
                    <div className={styles.placeholderInner}>
                        <div className={styles.plusCircle}>+</div>
                        <span>{groups.length ? 'Adding New Content' : 'Add at least one weighting group before creating assignments.'}</span>
                    </div>
                </div>
            )}
            {assignments.length > 0 && (
                <div className={styles.assignmentsTable}>
                    <div className={styles.assignmentsTableHeader}>
                        <span className={styles.colTitle}>Title</span>
                        <span className={styles.colType}>Type</span>
                        <span className={styles.colGroup}>Group</span>
                        <span className={styles.colDue}>Due Date</span>
                        <span className={styles.colPoints}>Points</span>
                        <span className={styles.colActions}></span>
                    </div>
                    <div className={styles.assignmentsTableBody}>
                        {assignments.map(a => (
                            <div key={a.id} className={styles.assignmentsRow}>
                                <span>{a.title}</span>
                                <span>{a.type}</span>
                                <span>{groups.find(g => g.id === a.groupId)?.name || '(Unnamed)'}</span>
                                <span>{a.dueDate}</span>
                                <span>{a.points}</span>
                                <button
                                    className={styles.removeBtn}
                                    type="button"
                                    onClick={() => removeAssignment(a.id)}
                                    title="Remove assignment"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            <AssignmentModal isOpen={isModalOpen} onClose={closeModal} onSave={handleModalSave} groups={groups} />
        </div>
    );
};

export default AssignmentsList;