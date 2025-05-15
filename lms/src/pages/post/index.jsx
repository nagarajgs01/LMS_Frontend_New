import React, { useState, useEffect, useRef } from "react";
import styles from "./styles.module.scss";
import PostList from "../../sections/posts/post-list";
import { useDropdown } from "./useDropDown";
const Post = () => {
    const categories = [
        { label: "Homework", color: "bg-sky-400" },
        { label: "Lab Manual", color: "bg-green-400" },
        { label: "Course Slides", color: "bg-pink-400" },
        { label: "Term Project", color: "bg-yellow-400" },
        { label: "Textbook", color: "bg-red-400" },
        { label: "Course Notes", color: "bg-blue-700" },
        { label: "Others", color: "bg-orange-400" },
    ];
    const postContentCategories = [
        "Q&A",
        "Resources",
        "Statistics",
    ];
    const postOptions = [
      "[CS01] Computer Science",
      "[CS02] Data Science",
      "[CS03] Machine Learning",
      "[CS04] Artificial Intelligence",
      "[CS05] Computer Vision",
      "[CS06] Natural Language Processing",
      "[CS07] Computer Networks",
    ];
    const sortOptions = [
        "Latest",
        "Hottest",
        "Highlights"
    ];
    const [selectedPostContentCategory, setSelectedPostContentCategory] = useState(postContentCategories[0]);
    const [selectedCategory, setSelectedCategory] = useState(categories[0].label);
    const [selectedPost, setSelectedPost] = useState(postOptions[0]);
    const [selectedSort, setSelectedSort] = useState(sortOptions[0]);
    const postDropdown = useDropdown();
    const sortDropdown = useDropdown();
    const handlePostSelect = (item) => {
        setSelectedPost(item);
        postDropdown.close();
    };
    const handleSortSelect = (item) => {
        setSelectedSort(item);
        sortDropdown.close();
    };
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
            {/* Post Header */}
            <div className={styles.postHeader}>
                {/* Title */}
                <div ref={postDropdown.ref} className="relative items-center space-x-1">
                    <button className="flex items-center gap-1 cursor-pointer" onClick={postDropdown.toggle}>
                        <span className="tracking-[0.02em] text-2xl font-semibold text-[rgba(45,55,72,1)]">
                            {selectedPost}
                        </span>
                        <img src="/icons/course/arrow-down-v2.png" alt="arrow-down" />
                    </button>
                    {postDropdown.isOpen && (
                    <div className="absolute mt-2 w-80 rounded-md shadow-lg bg-white ring-1 ring-black/5 z-10">
                        {postOptions.map((item, index) => (
                            <div
                            key={index}
                            onClick={() => handlePostSelect(item)}
                            className="cursor-pointer px-4 py-2 hover:bg-gray-100 text-primary-color"
                            >
                            {item}
                            </div>
                        ))}
                    </div>
                    )}
                </div>
                
                <div className={styles.spacer} />
                <div className={styles.postHeaderSearch}>
                    <img src="icons/search.png" alt="search" />
                    <input type="text" placeholder="Search" />
                </div>
                <button className="flex items-center gap-2 ml-3 px-4 py-1 bg-[rgba(86,111,232,1)] cursor-pointer text-white rounded-lg font-medium text-sm hover:bg-[rgba(86,111,232,0.8)] transition">
                  <span className="text-lg">+</span>
                    <span>New Post</span> 
                </button>
            </div>
            <div className="flex items-flex-start gap-8">
                {/* Post Categories */}
                <div className="mt-8 space-y-1 w-[30%]">
                {categories.map((item) => (
                    <div
                    key={item.label}
                    className={`flex items-center space-x-3 px-4 py-4 rounded-xl cursor-pointer hover:bg-[rgba(226,232,240,1)] ${
                        selectedCategory === item.label ? "bg-[rgba(226,232,240,1)]" : ""
                    }`}
                    onClick={() => setSelectedCategory(item.label)}
                    >
                    <span className={`w-3 h-3 rounded-full ${item.color}`} />
                    <span className="text-gray-800 font-medium tracking-tight">
                        {item.label}
                    </span>
                    </div>
                ))}
                </div>
                {/* Post Content */}
                <div className="w-[70%] mt-10">
                    {/* Post Content Header */}
                    <div className="flex items-center justify-between gap-4">
                        {postContentCategories.map((item, index) => (
                            <div className="flex items-center gap-2" key={index}>
                                <span className={`text-[1.1rem] font-medium text-[rgba(45,55,72,1)] cursor-pointer border-b-2
                                    ${selectedPostContentCategory === item ? "border-[rgba(86,111,232,1)]" : "border-transparent"}`} onClick={() => setSelectedPostContentCategory(item)}>{item}</span>
                            </div>
                        ))}
                        <div className="flex-1" />
                        <div ref={sortDropdown.ref} className="relative cursor-pointer items-center gap-2 border-1 border-[rgba(203,213,224,1)] hover:bg-[rgba(226,232,240,1)] rounded-lg px-4 py-1">
                            <div className="flex items-center gap-2" onClick={sortDropdown.toggle}>
                                <span className="text-[1rem] text-[rgba(45,55,72,1)]">{selectedSort}</span>
                                <img src="icons/posts/arrow-down-v2.png" alt="arrow-down" />
                            </div>
                            {sortDropdown.isOpen && (
                            <div className="absolute mt-2 right-0 w-40 rounded-md shadow-lg bg-white ring-1 ring-black/5 z-10">
                                {sortOptions.map((item, index) => (
                                    <div key={index} className="cursor-pointer px-4 py-2 hover:bg-gray-100 text-primary-color" onClick={() => handleSortSelect(item)}>{item}</div>
                                ))}
                            </div>
                        )}
                        </div>
                        
                    </div>
                    {/* Post Content Items */}
                    <PostList posts={posts} />
                </div>
            </div>
            {/* Post Footer */}
            {/* <div className={styles.postFooterContainer}>
                <div className={styles.postFooter}>
                    <p>What do you want to post?</p>
                    <div className={styles.postFooterActions}>
                        <p>Create a Post</p>
                        <img src="icons/posts/edit.png" alt="edit" />
                </div>
            </div>
            </div> */}
        </div>
    )
}

export default Post;
