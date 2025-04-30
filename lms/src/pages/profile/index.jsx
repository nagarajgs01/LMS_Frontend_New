import styles from "./styles.module.scss";
import { useState } from "react";


const Profile = () => {
    const [activeTab, setActiveTab] = useState("About");
    const [activeAction, setActiveAction] = useState("Learning");
    return (
    <div className="max-w-[1400px] mx-auto flex flex-col items-center p-8">
      {/* Cover Image */}
      <div className="w-full h-48 rounded-xl overflow-hidden mb-[-48px]">
        <img
          src="/icons/profile/header.png" // You can replace this with your own URL
          alt="Cover"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Profile Section */}
      <div className="flex w-full items-center gap-10 mt-10">
        {/* Profile Picture */}
        <div className="relative ml-10 mt-[-40px]">
          <img
            src="/icons/profile/avatar.png" // Replace with your profile image
            alt="Profile"
            className="max-w-40 max-h-40"
          />
          {/* Verified Badge */}
        </div>
        {/* Name and Info */}
        <div className="flex flex-col gap-1">
            <h2 className="mt-3 text-2xl font-medium tracking-wide">Sylvia Reyes</h2>
            <p className="text-lg text-[rgba(113,128,150,1)]">Manhattan College · Class of 2023</p>
        </div>
        <div className="flex-1"/>
        <button className="cursor-pointer mr-10 px-4 py-2 border border-[rgba(203,213,224,1)] rounded-lg text-gray-700 hover:bg-gray-100 transition">
            Edit Profile
        </button>
      </div>
       {/* Tabs */}
       <div className="w-[90%]">
        <div className="flex mt-10 space-x-6 justify-start gap-5">
            {["About", "My course", "Preferences"].map((item) => (
                <button
                key={item}
                className={`pb-2 cursor-pointer text-xl tracking-wide ${
                    activeTab === item
                    ? "border-b-5 border-[rgba(86,111,232,1)]"
                    : "border-b-5 border-transparent"
                }`}
                onClick={() => setActiveTab(item)}
                >
                {item}
                </button>
            ))}
            </div>
            <div className={styles.horizontalDivider}/>
        </div>
        {/* Analytics Section */}
        <div className="flex flex-row mt-8 w-[90%]">
          {/* Analytics Header */}
          <div className="flex flex-col">
            <h3 className="text-2xl font-md">Analytics</h3>
            <div className="flex flex-row gap-2 items-center">
                <img className="w-4 h-4" src="/icons/profile/eye-slash.png" alt="eye-slash" />
                <span className="text-sm text-[rgba(160,174,192,1)]">private to you</span>
            </div>
          </div>
          <div className="flex-1"/>
          {/* Action Tabs */}
          <div className="flex flex-row gap-2 mr-5">
            {/* Learning Tabs */}
            <button
                onClick={() => setActiveAction('Learning')}
                className={`cursor-pointer px-4 h-10 rounded-xl text-sm font-medium ${
                activeAction === 'Learning'
                    ? 'bg-[rgba(203,213,224,1)] text-gray-800'
                    : 'text-gray-400'
                }`}
            >
                Learning
            </button>
            {/* Posts Tab */}
            <button
                onClick={() => setActiveAction('Posts')}
                className={`cursor-pointer px-4 h-10 rounded-xl text-sm font-medium ${
                activeAction === 'Posts'
                    ? 'bg-[rgba(203,213,224,1)] text-gray-800'
                    : 'text-gray-400'
                }`}
            >
            Posts
            </button>
        </div>
      </div>
        {/* Analytics Content */}
        <div className="w-[85%] flex flex-row justify-between text-center text-gray-700 mt-10">
        {["Courses", "Project Briefs", "Assessments", "Hours Learning"].map((item) => (
            <>
            <div>
                <p className="text-md mb-2 text-[rgba(160,174,192,1)]">{item}</p>
                <p className="text-2xl font-bold">0</p>
            </div>
            {item !== "Hours Learning" && <div className={styles.verticalDivider}/>}
            </>
        ))}
        </div>
    </div>
    )
}

export default Profile;