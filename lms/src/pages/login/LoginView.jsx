import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useEffect } from 'react';
// import { useAccount } from 'src/context/AccountContext'; // Commented out AccountContext import

import { useAuth } from "./contexts/AuthContext";

export default function LoginView() {
  const [emailid, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [token, setToken] = useState(null);
  const [role, setRole] = useState('User');
//  const { account, setAccount } = useAccount(); // Commented out AccountContext hook call
  const [fieldErrors, setFieldErrors] = useState({});
  const getFieldError = (field) => fieldErrors[field] || '';
  const [rememberMe, setRememberMe] = useState(false);
  const [trigger, setTrigger] = useState(false);
  const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
  const { user, login, logout } = useAuth();


  const navigate = useNavigate();

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.data && event.data.redirectUrl) {
        navigate(event.data.redirectUrl);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, [navigate]);

  useEffect(() => {
    const savedAccount = localStorage.getItem('account');
    if (savedAccount) {
      const parsedAccount = JSON.parse(savedAccount);
      if (parsedAccount.token) {
//        setAccount(parsedAccount); // Commented out AccountContext usage
        navigate('/app');
      }
    }
  }, [navigate]); // Removed setAccount from dependency array

  const handleEmailChange = (e) => setEmail(e.target.value);
  const handlePasswordChange = (e) => setPassword(e.target.value);
  const togglePassword = () => setShowPassword(!showPassword);

  const handleRoleChange = (event) => {
    setRole(event.target.value);
  };

  const handleSignUpClick = (event) => {
    event.preventDefault();
    navigate('/signup');
  };

  const handleMicrosoftLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/microsoft`;
    } catch (err) {
      console.error("Error getting Micorsoft login URL:", error);
      setError("Failed to initiate Microsoft login.");
    }
  };

  const handleLinkedInLogin = async () => {
    try {
      const response = await axios.post(`${API_DOMAIN}/thirdParty/linkedIn/loginUrl`);
      console.log("linkedinapi",response)
      if (response.data.code === "200" && response.data?.data) {
        window.location.href = response.data.data;
      }
    } catch (err) {
      console.error("Error getting LinkedIn login URL:", error);
      setError("Failed to initiate LinkedIn login.");
    }
  };

  const handleGoogleLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/google`;
    } catch (err) {
      console.error("Error getting Google login URL:", error);
      setError("Failed to initiate Google login.");
    }
  };

  const handleFacebookLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/facebook`;
    } catch (err) {
      console.error("Error getting Google login URL:", error);
      setError("Failed to initiate Google login.");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      console.log(API_DOMAIN);
      const response = await axios.post(`https://dash.coursistant.com:8085/api/login`, { 
        email: emailid, 
        password, 
        role: 'USER'
      });
      console.log(response,"res");
      if (response.status === 200) {
        console.log(response);
        setToken(response.data.data.accessToken)
        setSuccess(response.data.message);
        setError('');
        login(response.data.data)

//        setAccount((prev) => { // Commented out AccountContext usage
//          const updatedAccount = {
//            ...prev,
//            userName: response.data.data.username,
//            official_name: response.data.data.name,
//            email: response.data.data.email,
//            role: "USER",
//            level: response.data.data.level || '',
//            id: response.data.data.id,
//            token: response.data.data.accessToken
//          };
//      
//          localStorage.setItem('account', JSON.stringify(updatedAccount));
//      
//          return updatedAccount;
//        });
        navigate('/');
      }
    } catch (err) {
      console.log("Login Failed");
      setFieldErrors({ password: 'Please, make sure your passwords match' });
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-white text-gray-900 px-4 font-['Inter']">
      <div className="w-full max-w-7xl grid grid-cols-1 lg:grid-cols-[55%_45%] rounded-xl overflow-hidden">
        {/* Left side image */}
        <div className="sp-2 flex flex-col items-center justify-center">
          <img src="/icons/login/login-img.png" alt="Coursistant UI" className="w-full h-full object-cover rounded-xl" />
        </div>

        {/* Right side form */}
        <div className="p-8 sm:p-10 ml-20 flex flex-col justify-center min-h-[600px]">
          <h2 className="text-3xl sm:text-4xl mb-4 text-gray-900">Hi, Welcome back <span>👋</span></h2>
          <p className="text-sm text-[#718096] mb-8">Welcome back! Please enter your details.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <button className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-2 rounded-lg text-sm font-normal cursor-pointer">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              Sign up with Google
            </button>
            <button className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-2 rounded-lg text-sm font-normal cursor-pointer">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#000000" d="M17.05 20.28c-.98.95-2.05.88-3.08.41-1.09-.47-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.41C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.19 2.31-.89 3.51-.84 1.54.07 2.7.61 3.44 1.57-3.14 1.88-2.29 5.13.22 6.15-.65 1.29-1.46 2.58-2.25 3.29zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
              </svg>
              Sign up with Apple
            </button>
            <button className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-2 rounded-lg text-sm font-normal cursor-pointer">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#0077B5" d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.32 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.79M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z"/>
              </svg>
              Sign up with Linkedin
            </button>
            <button className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-2 rounded-lg text-sm font-normal cursor-pointer">
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#1877F2" d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
              Sign up with Facebook
            </button>
          </div>

          <div className="flex items-center gap-2 my-4">
            <div className="flex-1 border-t border-gray-700"></div>
            <p className="text-xs text-[#2D3748]">Or Sign Up With Coursistant</p>
            <div className="flex-1 border-t border-gray-700"></div>
          </div>
          
          <form className="space-y-4 mt-6" onSubmit={handleSubmit}>
            <input
              value={emailid}
              onChange={handleEmailChange}
              placeholder="Enter email address"
              className="w-full px-4 py-3 rounded-lg bg-white border border-gray-300 text-gray-900 text-sm focus:border-[#566FE8] focus:outline-none"
              required
            />
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter password"
                className={`w-full px-4 py-3 rounded-lg bg-white border text-gray-900 text-sm focus:outline-none ${getFieldError('password') ? 'border-red-500' : 'border-gray-300 focus:border-[#566FE8]'}`}
                required
              />
              <button
                type="button"
                onClick={togglePassword}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm"
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>
            {getFieldError('password') && (
              <p className="text-red-500 text-sm text-right mt-0 mb-0">{getFieldError('password')}</p>
            )}

            <div className="flex flex-wrap items-center justify-between text-sm gap-2">
              <label className="flex items-center text-[#A0AEC0]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="mr-2 " 
                />
                Remember for 30 days
              </label>
              <a href="/forgotpassword" className="text-[#566FE8] text-sm hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#566FE8] hover:bg-[#7F9CF5] text-white text-sm mt-8"
            >
              Log in
            </button>
          </form>

          <p className="text-sm text-center mt-6">
            Don't have an account?
            <a href="/signup" className="text-[#566FE8] text-sm ml-1" onClick={handleSignUpClick}>Sign up</a>
          </p>
        </div>
      </div>
    </div>
  );
}
