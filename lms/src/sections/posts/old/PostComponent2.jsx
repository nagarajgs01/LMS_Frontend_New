import React from "react";

import { useNavigate } from "react-router-dom";

import "./PostComponent2.scss";

const PostComponent = ({ posts }) => {
  const navigate = useNavigate();
  return (
    <div className="posts-container2">
        <div className="posts-list">
        {posts.map((post, idx) => (
            <div className="post-item" key={idx}>
            <div className="post-item-content">
                <div className="post-item-content-header">
                <h2>{post.title}</h2>
                <div className="spacer" />
                <p>{post.time}</p>
                </div>
                <div className="post-item-actions-instructor">
                <img
                    className="course-header-instructor-image"
                    src={post.instructor.image}
                    alt="course-icon"
                />
                <div className="course-header-instructor">
                    <h1>{post.instructor.name}</h1>
                    <p>{post.instructor.role}</p>
                </div>
                <div className="post-item-actions-post-type">
                    <p>{post.postType}</p>
                </div>
                </div>
                <div className="post-item-content-body">
                <p>
                    {post.body}
                </p>
                </div>
            </div>
            <div className="post-item-footer">
                <div className="post-item-actions-actions">
                    <div className="post-item-actions-actions-item">
                        <img src="icons/posts/heart.png" alt="like" />
                        <p>{post.stats.likes}</p>
                    </div>
                    <div className="post-item-actions-actions-item">
                        <img src="icons/posts/message.png" alt="comment" />
                        <p className="message">{post.stats.comments}</p>
                    </div>
                    <div className="post-item-actions-actions-item">
                        <img src="icons/posts/share.png" alt="share" />
                        <p>{post.stats.shares}</p>
                    </div>
                </div>
                <div className="spacer" />
                <a className="cursor-pointer" onClick={() => navigate(`/post/${post.postId}`)}> Learn more</a>
            </div>
            </div>
        ))}
        </div>
    </div>
  );
};

export default PostComponent;
