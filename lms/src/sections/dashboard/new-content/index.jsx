import { useState } from "react";
import { useNavigate } from "react-router-dom";
const AddNewContent = ({ setShowModal }) => {
    const contentTypes = [
        { label: "Course", color: "bg-[rgba(34,204,238,1)]", path: "/course/add-content" },
        { label: "Assignments", color: "bg-[rgba(47,184,143,1)]", badge: "AI Power", path: "/create/assignments" },
        { label: "Posts", color: "bg-[rgba(242,115,22,1)]", path: "/create/posts" },
        { label: "Content", color: "bg-[rgba(224,85,226,1)]", path: "/create/content" },
    ]
    const [selectedContent, setSelectedContent] = useState(contentTypes[0]);
    const navigate = useNavigate();
    
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-[4px]">
            <div className="bg-white rounded-2xl p-6 w-[700px] max-w-full shadow-xl relative">
            <button
                className="absolute top-4 right-4 text-[rgba(160,174,192,1)] hover:text-gray-600 cursor-pointer"
                onClick={() => setShowModal(false)}
            >
                ✕
            </button>
            <h2 className="text-2xl font-semibold tracking-[0.02em] mb-6">Create new content</h2>
        
            <div className="grid grid-cols-2 gap-4 mb-6">
                {contentTypes.map(({ label, color, badge }) => (
                <div
                    key={label}
                    className={`border rounded-xl p-4 flex flex-col hover:shadow-md transition-all duration-300 cursor-pointer ${selectedContent.label === label ? "border-[rgba(86,111,232,1)]" : "border-[rgba(203,213,224,1)]"}`}
                    onClick={() => setSelectedContent(contentTypes.find(content => content.label === label))}
                >
                    <div className="flex items-center gap-2 mb-1">
                    <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center text-white text-sm`}>
                        <img src="/icons/add-content/teacher.png" alt="course" className="w-6 h-6" />
                    </div>
                    <span className="text-lg">{label}</span>
                    {badge && (
                        <span className="flex items-center gap-1 ml-auto text-xs bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-full">
                           <img src="/icons/add-content/ai-icon.png" alt="ai-power" className="w-3.5 h-3.5" />
                           {badge}
                        </span>
                    )}
                    </div>
                    <p className="text-sm">
                    Create and publish educational content for learners.
                    </p>
                </div>
                ))}
            </div>
        
            <div className="flex justify-end gap-3">
                <button
                className="cursor-pointer px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setShowModal(false)}
                >
                Cancel
                </button>
                <button className="cursor-pointer px-4 py-2 rounded-lg bg-[rgba(86,111,232,1)] text-white hover:bg-[rgba(86,111,232,0.9)]"
                        onClick={() => navigate(selectedContent.path)}
                >
                Create
                </button>
            </div>
            </div>
        </div>
    )
}

export default AddNewContent;