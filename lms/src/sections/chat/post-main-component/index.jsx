import Post from "./post";
import PostDetail from "./post-detail";
import PostHeader from "./header";
import { useState } from "react";
const PostMainComponent = ({ selectedChatSectionParams }) => {
    const [selectedPostId, setSelectedPostId] = useState(null);
    const handleSelectPost = ( postId ) => {
        setSelectedPostId(postId);
    };
    const handleBack = () => {
        setSelectedPostId(null);
    };
    return selectedPostId ? (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <PostHeader params={ { label: "Post" } }/>
            </div>

            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto">
                <PostDetail postId={selectedPostId} onBack={handleBack} />
            </div>
        </>
      ) : (
        <>
            {/* Header */}
            <div className="border-b border-[rgba(203,213,224,1)] px-6 py-[11.5px] h-[57px]">
                <PostHeader params={selectedChatSectionParams}/>
            </div>
        
            {/* Scrollable Content Area */}
            <div className="flex-1 overflow-y-auto">
                <Post onSelectPost={handleSelectPost} />
            </div>
        </>
      );
}   

export default PostMainComponent;