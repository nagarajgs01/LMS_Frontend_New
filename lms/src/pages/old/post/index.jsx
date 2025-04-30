import React, { useState } from "react";
import styles from "./styles.module.scss";
import PostComponent from "../../sections/posts/PostComponent2";
const Post = () => {
    const [activeTab, setActiveTab] = useState("All");
    const headerList = [
        "All",
        "HW1",
        "HW2",
        "Project",
        "Exam",
        "Logistics",
        "Other"
    ]
    const postTemplate = 
    {
        title: "TCP mode measurement",
        time: "12:14 PM",
        postType: "Question",
        body: "In this course, we'll be teaching the concepts of the JavaScript programming language and the cool functions you can use with it in the ProcessingJS library. Before you dig in, here's a brief tour of how we teach...",
        instructor: {
        name: "Sylvia Reyes",
        role: "Instructor",
        image: "icons/course/instructor.png",
        },
        postId: "1",
        stats: {
        likes: 12,
        comments: 5,
        shares: 5,
        },
    }
    const posts = Array(8).fill(null).map(() => ({ ...postTemplate }));
    return (
        <div className={styles.postContainer}>
            <div className={styles.postHeader}>
                <div className={styles.postHeaderSearch}>
                    <img src="icons/search.png" alt="search" />
                    <input type="text" placeholder="Search" />
                </div>
                <div className={styles.postHeaderList}>
                    {headerList.map((item, index) => (
                        <span key={index} className={activeTab === item ? "active" : ""} onClick={() => setActiveTab(item)}>{item}</span>
                    ))}
                </div>
                <div className={styles.spacer} />
                <img className="cursor-pointer" src="icons/posts/filter.png" alt="filter" />
                <div className={styles.postHeaderSort}>
                    <span>Sort</span>
                    <img src="icons/posts/arrow-down.png" alt="arrow-down" />
                </div>
                <div className={styles.chatFooterSend}>
                    summary
                    <img src="/icons/chat/send-star.png" alt="send-star"/>
                </div>
            </div>
            <div className={styles.postContent}>
                <PostComponent posts={posts} />
            </div>
            <div className={styles.postFooterContainer}>
                <div className={styles.postFooter}>
                    <p>What do you want to post?</p>
                    <div className={styles.postFooterActions}>
                        <p>Create a Post</p>
                        <img src="icons/posts/edit.png" alt="edit" />
                </div>
            </div>
            </div>
        </div>
    )
}

export default Post;
