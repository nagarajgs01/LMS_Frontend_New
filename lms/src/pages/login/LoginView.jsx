import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import rocketChatAPI from '../../utils/rocketChatApi';
import axios from 'axios';
import { Icon } from '@iconify/react';

export default function LoginView() {
  const [emailid, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [token, setToken] = useState(null);
  const [role, setRole] = useState('User');
  const [fieldErrors, setFieldErrors] = useState({});
  const getFieldError = (field) => fieldErrors[field] || '';
  const [rememberMe, setRememberMe] = useState(false);
  const [trigger, setTrigger] = useState(false);
  const API_DOMAIN = import.meta.env.VITE_API_DOMAIN_NAME;
  const { user, login, logout } = useAuth();
  const API_DOMAIN_SOCIALMEDIA = import.meta.env.VITE_THIRDPARTY_SIGNUP_API_DOMAIN_NAME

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
        navigate('/');
      }
    }
  }, [navigate]);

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
      window.location.href = `${API_DOMAIN_SOCIALMEDIA}/thirdParty/microsoft`;
    } catch (err) {
      console.error("Error getting Micorsoft login URL:", error);
      setError("Failed to initiate Microsoft login.");
    }
  };

  const handleLinkedInLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/linkedin`;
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
      window.location.href = `${API_DOMAIN_SOCIALMEDIA}/thirdParty/google`;
    } catch (err) {
      console.error("Error getting Google login URL:", error);
      setError("Failed to initiate Google login.");
    }
  };

  const handleFacebookLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN_SOCIALMEDIA}/thirdParty/facebook`;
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
      const response = await axios.post(`${API_DOMAIN}/login`, { 
        email: emailid, 
        password, 
        role: 'USER'
      });
      // console.log(response,"res");
      if (response.data.data && response.data.data.accessToken) {
        console.log(response);
        setToken(response.data.data.accessToken)
        setSuccess(response.data.message);
        setError('');
        
        // Auto-login to Rocket.Chat after successful LMS login
        try {
          console.log('🚀 Auto-authenticating with Rocket.Chat...');
          const rcResponse = await rocketChatAPI.login(emailid, password);
          
          if (rcResponse.success) {
            console.log('✅ Rocket.Chat auto-login successful');
            const userDataWithRC = {
              ...response.data.data,
              email: emailid,
              password: password,
              rocketChat: {
                userId: rcResponse.user.id,
                username: rcResponse.user.username,
                authenticated: true
              }
            };
            login(userDataWithRC);
          } else {
            console.warn('⚠️ Rocket.Chat auto-login failed, proceeding with LMS login only');
            const userDataWithRC = {
              ...response.data.data,
              email: emailid,
              password: password,
            };
            login(userDataWithRC);
          }
        } catch (rcError) {
          console.warn('⚠️ Rocket.Chat auto-login error:', rcError.message);
          // Still proceed with LMS login even if RC fails
          const userDataWithRC = {
            ...response.data.data,
            email: emailid,
            password: password,
          };
          login(userDataWithRC);
        }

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
      else if (response.data.code === "6001") {
        setFieldErrors({ password: 'Your account is locked. Please try again later.' });
      } 
      else if (response.data.code === "4021") {
        setFieldErrors({ email: 'User Does Not Exist. Please Signup' });
      }      
      else if (response.data.code === "6003") {
        setFieldErrors({ password: 'Please, make sure your passwords match.' });
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } catch (err) {
      console.log("Login Failed");
      setFieldErrors({ password: 'An unexpected error occurred. Please try again.' });
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  return (
    // <div className="min-h-screen flex items-center justify-center bg-white text-gray-900 px-4">
    <div className="min-h-screen flex flex-col justify-center items-center bg-white text-gray-900 px-4 overflow-auto">
      <div className="w-full max-w-[1500px] grid grid-cols-1 lg:grid-cols-[55%_45%] gap-10 rounded-xl">
        {/* Left side image */}
        <div className="sp-2 flex flex-col items-center justify-center">
          <img src="/icons/login/login-img.png" alt="Coursistant UI" className="w-full h-[95%] object-cover rounded-2xl" />
        </div>

        {/* Right side form */}
        <div className="mx-auto flex flex-col justify-center min-h-[600px] w-[512px]">
          <h2 className="text-3xl sm:text-4xl mb-6 text-gray-800">Hi, Welcome back <span>👋</span></h2>
          <p className="text-sm text-[#718096] mb-12">Welcome back! Please enter your details.</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <button onClick={handleGoogleLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="flat-color-icons:google" className="w-5 h-5" />
              Sign in with Google
            </button>
            <button onClick={handleMicrosoftLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="logos:microsoft-icon" className="w-5 h-5" />
              Sign in with Microsoft
            </button>
            <button onClick={handleLinkedInLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="logos:linkedin-icon" className="w-5 h-5" />
              
              Sign in with Linkedin
            </button>
            <button onClick={handleFacebookLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="logos:facebook" className="w-5 h-5" />
              Sign in with Facebook
            </button>
          </div>

          <div className="flex items-center gap-2 my-4">
            <div className="flex-1 border-t border-[#E2E8F0]"></div>
            <p className="text-xs text-[#2D3748]">Or Sign in With Coursistant</p>
            <div className="flex-1 border-t border-[#E2E8F0]"></div>
          </div>
          
          <form className="space-y-4 mt-6" onSubmit={handleSubmit}>
            <input
              value={emailid}
              onChange={handleEmailChange}
              placeholder="Enter email address"
              className={`w-full px-4 py-3 rounded-lg bg-white border text-gray-900 text-sm focus:outline-none mb-6 ${
                getFieldError('email') ? 'border-red-500' : 'border-gray-300 focus:border-[#566FE8]'
              }`}
              required
            />
            {getFieldError('email') && (
              <p className="text-red-400 text-[12px] text-right mt-[-20px]">{getFieldError('email')}</p>
            )}
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={handlePasswordChange}
                placeholder="Enter password"
                className={`w-full px-4 py-3 rounded-lg bg-white border text-gray-900 text-sm focus:outline-none ${getFieldError('password') ? 'border-red-500' : 'border-gray-300 focus:border-[#566FE8]'}`}
                required
              />
              
              <div className="absolute inset-y-0 right-3 flex items-center">
                <button
                  type="button"
                  onClick={togglePassword}
                  className="text-gray-500 hover:text-gray-700 cursor-pointer"
                >
                  <Icon icon={showPassword ? 'eva:eye-fill' : 'eva:eye-off-fill'} width={20} height={20} />
                </button>
              </div>
            </div>
            {getFieldError('password') && (
              <p className="text-red-400 text-[12px] text-right mt-[-0.75rem] mb-6">{getFieldError('password')}</p>
            )}

            <div className="flex flex-wrap items-center justify-between text-sm gap-2">
              <label className="flex items-center text-[#A0AEC0]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="mr-2 border-[#A0AEC0] rounded accent-[#566FE8] cursor-pointer"
                />
                Remember for 30 days
              </label>
              <a href="/forgotpassword" className=" text-[14px] text-[#566FE8] text-sm hover:underline">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#566FE8] hover:bg-[#7F9CF5] text-white text-sm mt-8 cursor-pointer"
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
