import styles from "./styles.module.scss";
import { useState, useEffect } from "react";
import About from "./about";
import MyCourse from "./myCourse";
import Preferences from "./preferences";
import { useAuth } from "../../contexts/AuthContext";
import Cropper from 'react-easy-crop';
import Slider from '@mui/material/Slider';
import getCroppedImg from '../../utils/cropImage';
import getProfileImageUrl from '../../utils/getImage';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import EditProfileModal from './editProfileModal';


const Profile = () => {
  
    const [activeTab, setActiveTab] = useState("My course");
    const { user } = useAuth();
    const VITE_PROFILE_API_DOMAIN = import.meta.env.VITE_PROFILE_API_DOMAIN_NAME;
    const VITE_PROFILE_API_AVATAR_DOMAIN_NAME=import.meta.env.VITE_PROFILE_API_AVATAR_DOMAIN_NAME
    const [isCropModalOpen, setCropModalOpen] = useState(false);
    const [imageSrc, setImageSrc] = useState(null);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState(null);
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    // Initialize avatar with cached value to prevent flash of default image
    const [avatarUrl, setAvatarUrl] = useState(() => {
      const cached = sessionStorage.getItem(`avatar_${user?.id}`);
      return cached || "/icons/default_avatar.jpg";
    });
    const [avatarLoading, setAvatarLoading] = useState(false);
    const [editModalOpen, setEditModalOpen] = useState(false);
    const [profileData, setProfileData] = useState(null);
    const navigate = useNavigate();

    // Extract fetchAvatar as a reusable function
    const fetchAvatar = async () => {
      if (!user?.id || !user?.accessToken) return;

      setAvatarLoading(true);
      try {
        // 1️⃣ Get the file path from your profile API
        const res = await axios.get(`${VITE_PROFILE_API_AVATAR_DOMAIN_NAME}/profile/user/${user.id}`, {
          headers: { 'token': user.accessToken },
          params: { self_user_id: user.id }
        });

        console.log("Avatar fetch - Full response:", res);

        // Validate response structure
        if (!res.data) {
          console.error("Avatar fetch - Invalid response: no data field");
          setAvatarUrl("/icons/default_avatar.jpg");
          return;
        }

        if (res.data && res.data.data) {
          const filePath = res.data.data.avatar; // Extract avatar field from profile data
          console.log("Avatar file path from profile API:", filePath);

          // Only fetch image if filePath exists and is not "null"
          if (filePath && filePath !== "null" && filePath !== "") {
            try {
              // 2️⃣ Fetch the actual image bytes
              console.log("Fetching image from:", `${import.meta.env.VITE_API_DOMAIN_NAME}/common/readFile`);
              const imageResponse = await axios.get(`${import.meta.env.VITE_API_DOMAIN_NAME}/common/readFile`, {
                headers: { 'token': user.accessToken },
                params: { filePath },
                responseType: 'arraybuffer', // important to get raw bytes
              });

              // Validate image response
              if (!imageResponse.data || imageResponse.data.byteLength === 0) {
                console.error("Avatar fetch - Empty image data received");
                setAvatarUrl("/icons/default_avatar.jpg");
                return;
              }

              // 3️⃣ Convert bytes to base64
              const base64 = btoa(
                new Uint8Array(imageResponse.data).reduce((data, byte) => data + String.fromCharCode(byte), '')
              );

              // 4️⃣ Set the avatar URL as a data URL
              const dataUrl = `data:image/png;base64,${base64}`;
              setAvatarUrl(dataUrl);
              // Cache the avatar for instant display on navigation
              sessionStorage.setItem(`avatar_${user.id}`, dataUrl);
              console.log("Avatar successfully loaded from server and cached");
            } catch (imageError) {
              console.error("Error fetching image file:", imageError);
              setAvatarUrl("/icons/default_avatar.jpg");
            }
          } else {
            console.log("No avatar file path or empty path, using default");
            setAvatarUrl("/icons/default_avatar.jpg");
            // Clear cache when no avatar
            sessionStorage.removeItem(`avatar_${user.id}`);
          }
        } else {
          console.log("No profile data, using default avatar");
          setAvatarUrl("/icons/default_avatar.jpg");
          // Clear cache when no profile data
          sessionStorage.removeItem(`avatar_${user.id}`);
        }
      } catch (err) {
        console.error("Avatar GET error:", err);
        console.error("Error details:", err.response?.data);
        setAvatarUrl("/icons/default_avatar.jpg");
        // Don't clear cache on error - keep showing last known avatar
      } finally {
        setAvatarLoading(false);
      }
    };

    // Initial fetch on mount or user change
    useEffect(() => {
      fetchAvatar();
    }, [user]);
    
    
    useEffect(() => {
      if (avatarUrl) {
        console.log("Avatar updated:", avatarUrl);
      }
    }, [avatarUrl]);


    const fetchProfileData = async () => {
      if (!user?.id) return;

      try {
        const response = await axios.get(
          `${VITE_PROFILE_API_DOMAIN}/profile/user/${user.id}`,
          {
            headers: { 'token': user.accessToken },
            params: { self_user_id: user.id }
          }
        );
        console.log("Profile data response:", response.data);
        if (response.data && response.data.data) {
          console.log("Setting profileData to:", response.data.data);
          console.log("preferredName value:", response.data.data.preferredName);
          setProfileData(response.data.data);

          // Also fetch avatar when profile data is refreshed
          await fetchAvatar();
        }
      } catch (err) {
        console.error("Profile data fetch error:", err);
      }
    };

    useEffect(() => {
      fetchProfileData();
    }, [user]);

    const name = user?.name;

    const onSelectFile = (e) => {
      if (e.target.files && e.target.files.length > 0) {
        const reader = new FileReader();
        reader.addEventListener('load', () => {
          setImageSrc(reader.result);
          setCropModalOpen(true);
        });
        reader.readAsDataURL(e.target.files[0]);
      }
    };

    const onCropComplete = (croppedArea, croppedAreaPixels) => {
      setCroppedAreaPixels(croppedAreaPixels);
    };

    const showCroppedImage = async () => {
      setAvatarLoading(true);
      try {
        console.log("Starting avatar upload process...");
        const croppedImg = await getCroppedImg(imageSrc, croppedAreaPixels);
        console.log("Image cropped successfully, size:", croppedImg.size);

        // 1️⃣ Upload the cropped image to the backend
        const formData = new FormData();
        formData.append("userId", user.id);

        // Include ALL profile fields from current profileData
        const profilePayload = {
          userId: user.id,
          preferredName: profileData?.preferredName ?? "",
          pronouns: profileData?.pronouns ?? "",
          introduction: profileData?.introduction ?? "",
          avatar: "null", // String "null" when uploading file
          schoolName: profileData?.schoolName ?? "",
          graduationYear: profileData?.graduationYear ?? "",
          major: profileData?.major ?? "",
          interest: profileData?.interest ?? "",
          profile: profileData?.profile ?? ""
        };

        formData.append("profile", JSON.stringify(profilePayload));
        formData.append("avatar", croppedImg, "avatar.jpg");

        console.log("Uploading avatar for user:", user.id);
        console.log("Profile payload:", profilePayload);

        const uploadRes = await axios.post(
          `${VITE_PROFILE_API_DOMAIN}/profile/update`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              'token': user.accessToken
            },
            params: { user_id: user.id }
          }
        );

        console.log("Avatar upload response status:", uploadRes.status);
        console.log("Avatar upload response data:", uploadRes.data);

        // ✅ Only update UI if upload succeeded
        if (uploadRes.status === 200 || uploadRes.data?.success) {
          console.log("Upload successful, re-fetching avatar from server...");

          // Close modal first for better UX
          setCropModalOpen(false);

          // Re-fetch avatar from server to get the actual saved image
          // This ensures we display what's actually stored, not just the local version
          await fetchAvatar();

          // Dispatch custom event to notify Header and other components
          window.dispatchEvent(new CustomEvent('profileUpdated', {
            detail: { avatarUpdated: true }
          }));

          console.log("Avatar refresh complete");
          // Don't show alert - the visual update is feedback enough
        } else {
          console.error("Upload failed - unexpected response:", uploadRes);
          alert('Failed to update avatar. Please try again.');
        }

        setCropModalOpen(false);
      } catch (e) {
        console.error("Avatar upload error:", e);
        console.error("Error response:", e.response?.data);
        console.error("Error status:", e.response?.status);

        let errorMessage = 'Failed to update avatar. ';
        if (e.response?.status === 413) {
          errorMessage += 'File size too large.';
        } else if (e.response?.status === 401) {
          errorMessage += 'Authentication failed. Please login again.';
        } else if (e.response?.status === 500) {
          errorMessage += 'Server error. Please try again later.';
        } else {
          errorMessage += 'Please try again.';
        }

        alert(errorMessage);
        setCropModalOpen(false);
      } finally {
        setAvatarLoading(false);
      }
    };
    

    return (
    <div className="max-w-[1400px] mx-auto flex flex-col items-center p-8">
      {/* Cover Image */}
      <div className="w-full h-48 rounded-xl overflow-hidden mb-[-48px]">
        <img
          src="/icons/profile/header.png"
          alt="Cover"
          className="w-full h-full object-cover"
        />
      </div>

      {/* Profile Section */}
      <div className="flex w-full items-center gap-10 mt-10">
        {/* Profile Picture */}
        <div className="relative ml-10 mt-[-40px]">
          <div className="relative">
            <img
              src={avatarUrl || "/icons/default_avatar.jpg"}
              alt="Profile"
              className={`max-w-40 max-h-40 rounded-full border-4 border-[rgba(203,213,224,1)] bg-gray-100 cursor-pointer ${avatarLoading ? 'opacity-50' : ''}`}
              onClick={() => !avatarLoading && document.getElementById('avatarUploadHome').click()}
            />
            {avatarLoading && (
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              </div>
            )}
          </div>
          <input type="file" accept="image/*" onChange={onSelectFile} style={{ display: 'none' }} id="avatarUploadHome" />
        </div>
        {/* Name and Info */}
        <div className="flex flex-col gap-1">
            <h2 className="mt-3 text-2xl font-medium tracking-wide">
              {console.log("Rendering name - profileData:", profileData, "preferredName:", profileData?.preferredName, "fallback name:", name)}
              {profileData?.preferredName || name}
            </h2>
            <p className="text-lg text-[rgba(113,128,150,1)]">
              {profileData?.schoolName || 'School not set'} · Class of {profileData?.graduationYear || 'N/A'}
            </p>
        </div>
        <div className="flex-1"/>
      
        <button className="cursor-pointer mr-10 px-4 py-2 border border-[rgba(203,213,224,1)] rounded-lg text-gray-700 hover:bg-gray-100 transition" onClick={() => setEditModalOpen(true)}>
            Edit Profile
        </button>
      </div>

       {/* Cropping Modal */}
      {isCropModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white p-6 rounded-lg flex flex-col items-center">
            <div className="relative w-72 h-72 bg-gray-200">
              <Cropper
                image={imageSrc}
                crop={crop}
                zoom={zoom}
                aspect={1}
                onCropChange={setCrop}
                onZoomChange={setZoom}
                onCropComplete={onCropComplete}
              />
            </div>
            <div className="w-60 mt-4">
              <Slider
                value={zoom}
                min={1}
                max={3}
                step={0.1}
                aria-labelledby="Zoom"
                onChange={(e, z) => setZoom(z)}
              />
            </div>
            <div className="flex gap-2 mt-4">
              <button
                className="px-4 py-2 border rounded"
                onClick={() => setCropModalOpen(false)}
                disabled={avatarLoading}
              >
                Cancel
              </button>
              <button
                className={`px-4 py-2 text-white rounded ${avatarLoading ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600'}`}
                onClick={showCroppedImage}
                disabled={avatarLoading}
              >
                {avatarLoading ? 'Uploading...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Tabs */}
      <div className="w-[90%]">
        <div className="flex mt-10 space-x-6 justify-start gap-5">
          {["My course"].map((item) => (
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
        {/* {activeTab === "About" && <About />} */}
        {activeTab === "My course" && <MyCourse />}
        {/* {activeTab === "Preferences" && <Preferences />} */}
        <EditProfileModal
          isOpen={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          onSaveSuccess={fetchProfileData}
        />
    </div>
    )
}

export default Profile;