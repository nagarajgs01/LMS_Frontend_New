import React, { useState } from 'react';
import styles from './styles.module.scss';

const AssignmentGroups = ({ value = [], onChange }) => {
    const [groups, setGroups] = useState(
        value.length ? value : [
        ]
    );

    const update = (next) => {
        setGroups(next);
        onChange && onChange(next);
    };

    const addGroup = () => {
        const next = [
            ...groups,
            { id: Date.now(), name: '', weight: '' }
        ];
        update(next);
    };

    const updateField = (id, field, val) => {
        update(groups.map(g => g.id === id ? { ...g, [field]: val } : g));
    };

    const removeGroup = (id) => {
        update(groups.filter(g => g.id !== id));
    };

    const totalWeight = groups.reduce((acc, g) => acc + (parseFloat(g.weight) || 0), 0);

    return (
        <div className={styles.card}>
            <div className={styles.sectionHeaderRow}>
                <h3>Assignments are weighted by group</h3>
                <button
                    type="button"
                    className={styles.lightActionBtn}
                    onClick={addGroup}
                >
                    Add new
                </button>
            </div>

            {groups.length === 0 && (
                <div className={styles.dashedPlaceholder} onClick={addGroup}>
                    <div className={styles.placeholderInner}>
                        <div className={styles.plusCircle}>+</div>
                        <span>Adding New Content</span>
                    </div>
                </div>
            )}

            {groups.length > 0 && (
                <div className={styles.groupsTable}>
                    <div className={styles.groupsTableHeader}>
                        <span className={styles.colName}>Group Name</span>
                        <span className={styles.colWeight}>Weight (%)</span>
                        <span className={styles.colActions}></span>
                    </div>
                    <div className={styles.groupsTableBody}>
                        {groups.map(g => (
                            <div key={g.id} className={styles.groupsRow}>
                                <input
                                    className={styles.groupNameInput}
                                    placeholder="e.g. Homework"
                                    value={g.name}
                                    onChange={e => updateField(g.id, 'name', e.target.value)}
                                />
                                <input
                                    className={styles.groupWeightInput}
                                    placeholder="%"
                                    value={g.weight}
                                    onChange={e => {
                                        const raw = e.target.value;
                                        if (/^\d{0,3}?$/.test(raw)) {
                                            updateField(g.id, 'weight', raw);
                                        }
                                    }}
                                />
                                <button
                                    type="button"
                                    className={styles.removeBtn}
                                    onClick={() => removeGroup(g.id)}
                                    title="Remove group"
                                >
                                    ×
                                </button>
                            </div>
                        ))}
                    </div>
                    <div className={styles.groupsFooter}>
                        <span className={totalWeight === 100 ? styles.totalOk : styles.totalWarn}>
                            Total: {totalWeight || 0}%
                        </span>
                        {totalWeight !== 100 && (
                            <span className={styles.totalNote}>Recommended total weight: 100%</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default AssignmentGroups;
