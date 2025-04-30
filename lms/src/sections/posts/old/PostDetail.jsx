import { useParams } from "react-router-dom";
import "./PostDetail.scss";
import { useState } from "react";
const PostDetail = () => {
    const { postId } = useParams();
    const [activePostDetail, setActivePostDetail] = useState(0);
    const postDetails = [
        {
            title: "TCP mode measurement",
            time: "12:14 PM",
            instructor: "Sylvia Reyes",
            instructorTitle: "Instructor",
            instructorImage: "/icons/posts/instructor.png",
            postType: "question",
        },
        {
            title: "TCP mode measurement",
            time: "12:14 PM",
            instructor: "Sylvia Reyes",
            instructorTitle: "Instructor",
            instructorImage: "/icons/posts/instructor.png",
            postType: "none",
        },
        {
            title: "TCP mode measurement",
            time: "12:14 PM",
            instructor: "Sylvia Reyes",
            instructorTitle: "Instructor",
            instructorImage: "/icons/posts/instructor.png",
            postType: "question",
        },
    ]
    return (
        <div className="post-detail-container">
            <div className="post-detail-header">
                <p>Posts</p>
                <img src="/icons/course/arrow-right_v3.png" alt="arrow-right" />
                <p>What is Programming?</p>
            </div>
            <div className="post-detail-content">
                <div className="post-detail-category">
                    <div className="post-detail-search">
                        <img className="cursor-pointer" src="/icons/search.png" alt="search" />
                        <input type="text" placeholder="Search" className="learning-input" />
                    </div>
                    <div className="post-detail-category-title">
                        <p>HW1</p>
                        <div className="spacer" />
                        <img className="setting-icon" src="/icons/posts/setting-4.png" alt="setting" />
                        <div className="sort-box">  
                            <p>Sort</p>
                            <img src="/icons/posts/arrow-down_v2.png" alt="arrow-down_v2" />
                        </div>
                    </div>
                    <div className="horizontal-divider"></div>
                    <div className="post-detail-list-container">
                        {postDetails.map((postDetail, index) => (
                            <div key={index} className={`post-detail-item ${activePostDetail === index ? "active" : ""}`} onClick={() => setActivePostDetail(index)}>
                                <div className="post-detail-item-content">
                                    <div className="post-detail-item-header">
                                        <p className="title">{postDetail.title}</p>
                                        <div className="spacer" />
                                        <p className="time">{postDetail.time}</p>
                                    </div>
                                    <div className="post-instructor-container">
                                        <img className="instructor-image" src={postDetail.instructorImage} alt="avatar1" />
                                        <div className="post-instructor-info">
                                            <p className="instructor-name">{postDetail.instructor}</p>
                                            <p className="instructor-title">{postDetail.instructorTitle}</p>
                                        </div>
                                        {postDetail.postType === "question" && (
                                            <div className="post-type-box">
                                                <p>Question</p>
                                            </div>
                                        )}
                                    </div>
                                    <p className="post-content">This is a test post which will not receive ananswer will not receive ananswer ...</p>
                                </div>

                            </div>
                        ))}
                    </div>
                </div>
                <div className="post-detail-description">
                    <div className="post-detail-reading">
                        <div className="post-detail-reading-content">
                            <div className="post-detail-reading-content-header">
                                <h3>What is Programming?</h3>
                                <img src="/icons/posts/share.png" alt="share" />
                            </div>
                            
                            <p>In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most. <br></br>
                            Normally, we teach on Khan Academy using videos, but here in programming land, we teach with something we call "talk-throughs". A talk-through is like a video, but it's actually interactive- you can pause at any time if you want to play with the code yourself, and you can spin-off if you want to make your own version of what we made. Here's an animated GIF of a talk-through (there will be sound in the actual talk-throughs!):</p>
                            <img className="sample-reading" src="/icons/course/sample_reading.png" alt="sample-reading" />
                            <div className="question-example-container">
                                <div className="question-example-box">
                                    <p>1. Will we be teaching the concepts?</p>
                                </div>
                                <div className="question-example-box">
                                    <p>2. Will we be practicing the concepts?</p>
                                </div>
                            </div>
                            <div className="post-detail-description-transcript-tap">
                                <p>Comment</p>
                            </div>
                            <div className="horizontal-divider"></div>
                        </div>
                        <div className="post-detail-reading-chat">
                            <div className="post-detail-reading-chat-header">
                                <img src="/icons/course/AI_blue.png" alt="AI-icon" />
                                <p>AI Course</p>
                                <div className="spacer" />
                                <img className="cursor-pointer" src="/icons/course/rotate-right.png" alt="arrow-right" />
                                <img className="cursor-pointer" src="/icons/course/setting-4.png" alt="setting" />
                            </div>
                            <p className="content">In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach programming here on Khan Academy, and how we think you can learn the most.</p>
                            <p className="asking">Keep asking</p>
                            <p className="asking-example">will we be teaching the concepts?</p>
                            <p className="asking-example">will we be practicing examples?</p>
                            <div className="post-detail-reading-chat-footer">
                                <div className="continue-box">
                                    <p>Continue chatting</p>
                                    <img src="/icons/course/summary.png" alt="summarize" />
                                </div>
                                <div className="spacer" />
                                <img className="cursor-pointer" src="/icons/course/archive-add.png" alt="archive-add" />
                                <img className="cursor-pointer" src="/icons/course/copy.png" alt="copy" />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div className="post-footer-container">
                <div className="post-footer">
                    <p>What do you want to post?</p>
                    <div className="post-footer-actions">
                        <p>Create a Post</p>
                        <img src="/icons/posts/edit.png" alt="edit" />
                </div>
            </div>
            </div>
        </div>
    )
}

export default PostDetail;