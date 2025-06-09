import styles from "./styles.module.scss";
import { useState } from "react";
import About from "./about";
import MyCourse from "./myCourse";
import Preferences from "./preferences";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import EditProfileModal from "./editProfileModal";

const Profile = () => {
    const [activeTab, setActiveTab] = useState("About");
    const { user } = useAuth();
    const profileImage = user?.avatar || "/icons/default_avatar.jpg";
    const name = user?.name;
    const navigate = useNavigate();
    const [isEditModalOpen, setEditModalOpen] = useState(false);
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
            src={profileImage} 
            alt="Profile"
            className="max-w-40 max-h-40 rounded-full border-4 border-[rgba(203,213,224,1)] bg-gray-100"
          />
          {/* Verified Badge */}
        </div>
        {/* Name and Info */}
        <div className="flex flex-col gap-1">
            <h2 className="mt-3 text-2xl font-medium tracking-wide">{name}</h2>
            <p className="text-lg text-[rgba(113,128,150,1)]">Manhattan College · Class of 2023</p>
        </div>
        <div className="flex-1"/>
        <button className="cursor-pointer mr-3 px-4 py-2 border border-[rgba(203,213,224,1)] rounded-lg text-gray-700 hover:bg-gray-100 transition" onClick={() => navigate('/settings')}>
            Settings
        </button>
        <button className="cursor-pointer mr-10 px-4 py-2 border border-[rgba(203,213,224,1)] rounded-lg text-gray-700 hover:bg-gray-100 transition" onClick={() => setEditModalOpen(true)}>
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
        {/* About Tab */}
        {activeTab === "About" && <About />}
        {activeTab === "My course" && <MyCourse />}
        {activeTab === "Preferences" && <Preferences />}
        <EditProfileModal isOpen={isEditModalOpen} onClose={() => setEditModalOpen(false)} />
    </div>
    )
}

export default Profile;