import React, { useState } from 'react';
import FileUploadBox from '../../../dashboard/new-content/create-content/file-upload';

const Assignments = ({ value, onChange, groups = [], fileUploadBoxStyle }) => {
    const [file, setFile] = useState(null);
    return (
        <div>
            <div style={{ marginBottom: '1.5rem', ...fileUploadBoxStyle }}>
                <FileUploadBox file={file} setFile={setFile} style={fileUploadBoxStyle} />
            </div>
        </div>
    );
};

export default Assignments;