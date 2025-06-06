import React, { useState } from "react";
import styles from "./styles.module.scss";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

const EditProfileModal = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const [role, setRole] = useState("Student");
  const [level, setLevel] = useState("Junior");
  const [schoolName, setSchoolName] = useState("Manhattan College");
  const [orderN, setOrderN] = useState("8547921");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = user?.id;
    if (!userId) {
      alert("User ID not found");
      return;
    }
    const formData = new FormData();
    formData.append("userId", userId);
    formData.append(
      "profile",
      JSON.stringify({
        userId,
        preferredName: fullName,
        email,
        profile: role,
        level,
        schoolName,
        orderN,
        avatar: null,
      })
    );
    formData.append("avatar", null);
    try {
      await axios.post("http://localhost:9090/api/profile/update", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      alert("Profile updated (request sent)");
      onClose();
    } catch (err) {
      alert("Error updating profile");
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
          <input className="border rounded px-3 py-2" type="text" placeholder="Enter user name" value={fullName} onChange={e => setFullName(e.target.value)} />
          <label className="font-medium">Email</label>
          <input className="border rounded px-3 py-2" type="email" placeholder="Enter user emails" value={email} onChange={e => setEmail(e.target.value)} />
          <label className="font-medium">Role</label>
          <input className="border rounded px-3 py-2 text-gray-400" type="text" value={role} onChange={e => setRole(e.target.value)} />
          <label className="font-medium">Level</label>
          <input className="border rounded px-3 py-2 text-gray-400" type="text" value={level} onChange={e => setLevel(e.target.value)} />
          <label className="font-medium">School</label>
          <input className="border rounded px-3 py-2 text-gray-400" type="text" value={schoolName} onChange={e => setSchoolName(e.target.value)} />
          <label className="font-medium">Order N</label>
          <input className="border rounded px-3 py-2 text-gray-400" type="text" value={orderN} onChange={e => setOrderN(e.target.value)} />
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