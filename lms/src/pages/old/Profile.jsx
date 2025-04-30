import "./Profile.scss";
import { useState } from "react";
const Profile = () => {
    const [activeTab, setActiveTab] = useState("About");
    const [activeAction, setActiveAction] = useState("Learning");
    return (
        <div className="profile-container">
            <img src = "/icons/profile/header.png" alt="header" />
            <div className="profile-content-container">
            <div className="profile-header">
                <img className="profile-avatar" src="/icons/profile/avatar.png" alt="avatar" />
                <div className="profile-info">
                    <h1>Sylvia Reyes</h1>
                    <p>Manhattan College · Class of 2023</p>
                </div>
                <div className="spacer"></div>
                <div className="profile-actions">
                    <button className="profile-button">Edit Profile</button>
                    <button className="profile-button">
                        <img src="/icons/profile/more.png" alt="logout" />
                    </button>
                </div>
            </div>
            <div className="profile-tab">
                <p onClick={() => setActiveTab("About")}>
                    About
                    {activeTab === "About" && <div style={{width: "3.4rem"}} className="active-tab"></div>}
                </p>
                <p onClick={() => setActiveTab("My course")}>
                    My course
                    {activeTab === "My course" && <div style={{width: "5.8rem"}} className="active-tab"></div>}
                </p>
                <p onClick={() => setActiveTab("Study Group")}>
                    Study Group
                    {activeTab === "Study Group" && <div style={{width: "7.1rem"}} className="active-tab"></div>}
                </p>
                <p onClick={() => setActiveTab("Progress")}>
                    Progress
                    {activeTab === "Progress" && <div style={{width: "5.2rem"}} className="active-tab"></div>}
                </p>
            </div>
            <div className="horizontal-divider"></div>
            <div className="anlaytics">
                <div className="analytics-box">
                <p>Analytics</p>
                    <div className="private-to-you">
                        <img src="/icons/profile/eye-slash.png" alt="eye-slash" />
                        <p>Private to you</p>
                    </div>
                </div>
                <div className="spacer"></div>
                <button onClick={() => setActiveAction("Learning")} className={`action-button ${activeAction === "Learning" ? "active" : ""}`}>Learning</button>
                <button onClick={() => setActiveAction("Posts")} className={`action-button ${activeAction === "Posts" ? "active" : ""}`}>Posts</button>
            </div>
            </div>
            
        </div>
    )
}

export default Profile;