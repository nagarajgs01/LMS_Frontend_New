import React, { useState, useEffect } from "react";
import styles from "./styles.module.scss";
import axios from "axios";
import { useAuth } from "../../contexts/AuthContext";

const EditProfileModal = ({ isOpen, onClose, onSaveSuccess }) => {
  const { user } = useAuth();
  const [profileData, setProfileData] = useState(null);
  


  useEffect(() => {
    console.log("Modal open:", isOpen, "User:", user);
    const fetchProfile = async () => {
      if (isOpen && user?.id) {
        console.log("Fetching profile for userId:", user.id);
        try {
          //const res = await axios.get(
          //  `${import.meta.env.VITE_PROFILE_API_DOMAIN_NAME}/profile/user/${user.id}`,
          //  {
          //    headers: { 'token': user.accessToken },
          //    params: { self_user_id: user.id }
          //  }
          //);
          const res = await axios.get(
            `${import.meta.env.VITE_PROFILE_API_DOMAIN_NAME}/profile/user/${user.id}`,
            {
              headers: { 'token': user.accessToken },
              params: { self_user_id: user.id }
            }
          );
          if (res.data && res.data.data) {
            setProfileData(res.data.data);
          }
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

  // ===== OLD CODE (Legacy) =====
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   const userId = user?.id;
  //   if (!userId || !profileData) {
  //     alert("User ID not found");
  //     return;
  //   }
  //   const formData = new FormData();
  //   formData.append("userId", userId);
  //   formData.append(
  //     "profile",
  //     JSON.stringify({
  //       userId,
  //       id: profileData.id || userId,
  //       level: profileData.level,
  //       schoolName: profileData.schoolName ?? "",
  //       orderN: profileData.orderN,
  //     })
  //   );
  //   if (croppedImage) {
  //     formData.append("avatar", croppedImage, "avatar.jpg");
  //   } else {
  //     formData.append("avatar", null);
  //   }
  //   try {
  //     const res = await axios.post(
  //       `${import.meta.env.VITE_API_DOMAIN_NAME}/profile/update`,
  //       formData,
  //       { headers: { "Content-Type": "multipart/form-data" } }
  //     );
  //
  //     onClose();
  //   } catch (err) {
  //     alert("Error updating profile");
  //     console.error("Profile update error:", err);
  //   }
  // };

  // // ===== NEW CODE =====
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   const userId = user?.id;
  //   if (!userId || !profileData) {
  //     alert("User ID not found");
  //     return;
  //   }

  //   const formData = new FormData();
  //   formData.append("userId", userId);
  //   formData.append(
  //     "profile",
  //     JSON.stringify({
  //       userId,
  //       id: profileData.id || userId,
  //       preferredName: profileData.preferredName ?? "",
  //       dateOfBirth: profileData.dateOfBirth ?? "",
  //     })
  //   );
  //   formData.append("avatar", null);

  //   try {
  //     const res = await axios.post(
  //       `${import.meta.env.VITE_PROFILE_API_DOMAIN_NAME}/profile/update`,
  //       formData,
  //       {
  //         headers: {
  //           "Content-Type": "multipart/form-data",
  //           'token': user.accessToken
  //         },
  //         params: { key: userId }
  //       }
  //     );

  //     alert("Profile updated successfully!");
  //     onClose();
  //   } catch (err) {
  //     alert("Error updating profile");
  //     console.error("Profile update error:", err);
  //   }
  // };


  const handleSubmit = async (e) => {
    e.preventDefault();
    const userId = user?.id;

    console.log("=== SUBMIT DEBUG START ===");
    console.log("userId:", userId);
    console.log("profileData:", profileData);
    console.log("Current avatar path:", profileData?.avatar);

    if (!userId || !profileData) {
      alert("User ID not found");
      return;
    }

    const formData = new FormData();
    formData.append("userId", userId);

    // Include ALL profile fields (required by API)
    const profilePayload = {
      userId,
      preferredName: profileData.preferredName ?? "",
      pronouns: profileData.pronouns ?? "",
      introduction: profileData.introduction ?? "",
      avatar: profileData.avatar || "null", // Preserve existing avatar path or "null" if none
      schoolName: profileData.schoolName ?? "",
      graduationYear: profileData.graduationYear ?? "",
      major: profileData.major ?? "",
      interest: profileData.interest ?? "",
      profile: profileData.profile ?? "",
      // dateOfBirth: profileData.dateOfBirth ?? "",
    };

    console.log("Profile payload being sent:", profilePayload);
    console.log("Avatar value in payload:", profilePayload.avatar);
    formData.append("profile", JSON.stringify(profilePayload));
    // Don't append empty avatar - backend will use avatar path from JSON


    const updateUrl = `${import.meta.env.VITE_PROFILE_API_DOMAIN_NAME}/profile/update`;
    console.log("Update URL:", updateUrl);
    console.log("Params:", { user_id: userId });
    console.log("Token:", user.accessToken);

    try {
      console.log("Sending POST request...");
      const res = await axios.post(
        updateUrl,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
            'token': user.accessToken
          },
          params: { user_id: userId }
        }
      );

      console.log("Update response:", res);
      console.log("Update response data:", res.data);
      alert("Profile updated successfully!");

      // Dispatch custom event to notify Header and other components
      window.dispatchEvent(new CustomEvent('profileUpdated', {
        detail: { preferredName: profileData.preferredName }
      }));

      // Notify parent to re-fetch profile data
      if (onSaveSuccess) {
        onSaveSuccess();
      }

      onClose();
    } catch (err) {
      console.error("=== ERROR DEBUG ===");
      console.error("Profile update error:", err);
      console.error("Error response:", err.response);
      console.error("Error response data:", err.response?.data);
      console.error("Error response status:", err.response?.status);
      console.error("Error response headers:", err.response?.headers);
      alert("Error updating profile - check console for details");
    }
    console.log("=== SUBMIT DEBUG END ===");
  };

  if (!isOpen) return null;



  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <button className={styles.closeBtn} onClick={onClose}>&times;</button>
        <h2 className="text-2xl font-semibold mb-6">Profile</h2>
        <form className="flex flex-col gap-2" onSubmit={handleSubmit}>
          <label className="text-[12px] font-lite">Preferred Name</label>
          <input
            className="border rounded-xl text-[12px] ont-lite px-3 py-2 h-[40px] border-[#E2E8F0]"
            type="text"
            value={profileData?.preferredName || ""}
            onChange={(e) => handleChange('preferredName', e.target.value)}
          />
          <label className="text-[12px]">Date of Birth</label>
          <input
            className="border rounded-xl text-[12px] px-3 py-2 h-[40px] border-[#E2E8F0]"
            type="text"
            placeholder="MM/DD/YY"
            // value={profileData?.dateOfBirth || ""}
            // onChange={(e) => handleChange('dateOfBirth', e.target.value)}
          />
          {/* <div className="border-t-2 border-dashed border-gray-300 w-full my-5" />
          <label className="text-[12px]">Role</label>
          <input  className="border rounded-xl text-[12px]  px-3 py-2 h-[40px] border-[#E2E8F0]" type="text" value={user?.role || "Student"} readOnly />
          <label className="text-[12px]">Level</label>
          <input  className="border rounded-xl text-[12px]  px-3 py-2 h-[40px] border-[#E2E8F0]" type="text" value={profileData?.level ?? "Junior"} readOnly />
          <label className="text-[12px]">School</label>
          <input  className="border rounded-xl text-[12px]  px-3 py-2 h-[40px] border-[#E2E8F0]" type="text" value={profileData?.schoolName ?? "Manhattan College"} onChange={e => handleChange('schoolName', e.target.value)} />
          <label className="text-[12px]">Order N</label>
          <input  className="border rounded-xl text-[12px]  px-3 py-2 h-[40px] border-[#E2E8F0]" type="text" value={profileData?.orderN ?? "8547921"} readOnly /> */}
          <div className="flex justify-end gap-2 mt-4">
            <button type="button" className="px-4 py-1 border border-[#CBD5E0] rounded-lg text-[12px] cursor-pointer" onClick={onClose}>Cancel</button>
            <button type="submit" className="px-4 py-1 bg-[#566FE8] text-white rounded-lg text-[12px] cursor-pointer">Save changes</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfileModal; 