import React, { useState } from 'react';
import styles from './styles.module.scss';

const blankAssignment = (groups) => ({
    id: Date.now(),
    title: '',
    groupId: groups[0]?.id || null,
    dueDate: '',
    points: '',
    type: 'Homework'
});

const assignmentTypes = ['Homework', 'Lab', 'Project', 'Quiz', 'Exam', 'Other'];

const AssignmentsList = ({ groups = [], value = [], onChange }) => {
    const [assignments, setAssignments] = useState(value.length ? value : []);

    const update = (next) => {
        setAssignments(next);
        onChange && onChange(next);
    };

    const addAssignment = () => {
        update([...assignments, blankAssignment(groups)]);
    };

    const updateField = (id, field, val) => {
        update(assignments.map(a => a.id === id ? { ...a, [field]: val } : a));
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
                    onClick={addAssignment}
                    disabled={groups.length === 0}
                    title={groups.length === 0 ? 'Create a group first' : 'Add assignment'}
                >
                    Add new
                </button>
            </div>

            {assignments.length === 0 && (
                <div className={styles.dashedPlaceholder} onClick={groups.length ? addAssignment : undefined}>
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
                                <input
                                    className={styles.assignmentTitleInput}
                                    placeholder="Assignment title"
                                    value={a.title}
                                    onChange={e => updateField(a.id, 'title', e.target.value)}
                                />
                                <select
                                    className={styles.assignmentTypeSelect}
                                    value={a.type}
                                    onChange={e => updateField(a.id, 'type', e.target.value)}
                                >
                                    {assignmentTypes.map(t => <option key={t}>{t}</option>)}
                                </select>
                                <select
                                    className={styles.assignmentGroupSelect}
                                    value={a.groupId || ''}
                                    onChange={e => updateField(a.id, 'groupId', e.target.value)}
                                    disabled={groups.length === 0}
                                >
                                    {groups.map(g => (
                                        <option key={g.id} value={g.id}>{g.name || '(Unnamed)'}</option>
                                    ))}
                                </select>
                                <input
                                    type="date"
                                    className={styles.assignmentDueInput}
                                    value={a.dueDate}
                                    onChange={e => updateField(a.id, 'dueDate', e.target.value)}
                                />
                                <input
                                    className={styles.assignmentPointsInput}
                                    placeholder="Pts"
                                    value={a.points}
                                    onChange={e => {
                                        const raw = e.target.value;
                                        if (/^\d{0,5}?$/.test(raw)) {
                                            updateField(a.id, 'points', raw);
                                        }
                                    }}
                                />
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
        </div>
    );
};

export default AssignmentsList;
