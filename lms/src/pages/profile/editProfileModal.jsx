import React, { useState, useEffect } from "react";
import styles from "./styles.module.scss";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

const EditProfileModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);

  useEffect(() => {
    console.log("Modal open:", isOpen, "User:", user);
    const fetchProfile = async () => {
      if (isOpen && user?.id) {
        console.log("Fetching profile for userId:", user.id);
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_API_DOMAIN_NAME || 'http://localhost:8085/api'}/profile/user/${user.id}`
          );
          setProfileData(res.data);
        } catch (err) {
          console.error("Profile fetch error:", err);
          setProfileData(null);
        }
      } else if (!isOpen) {
        setProfileData(null);
      }
    };
    fetchProfile();
  }, [isOpen, user]);

  const handleChange = (field, value) => {
    setProfileData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = user?.id;
    if (!userId || !profileData) {
      alert("User ID not found");
      return;
    }
    const formData = new FormData();
    formData.append("userId", userId);
    formData.append(
      "profile",
      JSON.stringify({
        userId,
        id: profileData.id || userId,
        level: profileData.level,
        schoolName: profileData.schoolName ?? "",
        orderN: profileData.orderN,
        // so, currently, the only field that is editable is the school due to some schema and design mismatches
      })
    );
    formData.append("avatar", null);
    try {
      const res = await axios.post(
        `${import.meta.env.VITE_API_DOMAIN_NAME || 'http://localhost:8085/api'}/profile/update`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );
      onClose();
    } catch (err) {
      alert("Error updating profile");
      console.error("Profile update error:", err);
    }
  };

  if (!isOpen) return null;

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        <h2 className="text-2xl font-semibold mb-6">Profile</h2>
        <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
          <label className="font-medium">Full Name</label>
          <input className="border rounded px-3 py-2 bg-gray-100" type="text" value={user?.name || user?.fullName || ""} readOnly />
          <label className="font-medium">Email</label>
          <input className="border rounded px-3 py-2 bg-gray-100" type="email" value={user?.email || ""} readOnly />
          <label className="font-medium">Role</label>
          <input className="border rounded px-3 py-2 bg-gray-100" type="text" value={user?.role || "Student"} readOnly />
          <label className="font-medium">Level</label>
          <input className="border rounded px-3 py-2 bg-gray-100" type="text" value={profileData?.level ?? "Junior"} readOnly />
          <label className="font-medium">School</label>
          <input className="border rounded px-3 py-2" type="text" value={profileData?.schoolName ?? "Manhattan College"} onChange={e => handleChange('schoolName', e.target.value)} />
          <label className="font-medium">Order N</label>
          <input className="border rounded px-3 py-2 bg-gray-100" type="text" value={profileData?.orderN ?? "8547921"} readOnly />
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="px-4 py-2 border rounded" onClick={onClose}>Cancel</button>
            <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal; 