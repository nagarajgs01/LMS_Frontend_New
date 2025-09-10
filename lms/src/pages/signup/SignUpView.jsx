import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Icon } from '@iconify/react';
import { useAuth } from "../../contexts/AuthContext";
import { EllipsisVertical } from 'lucide-react';
import rocketChatAPI from '../../services/rocketChatApi';

export default function SignUpView() {
  const navigate = useNavigate();
  const [inputUsername, setInputUsername] = useState('');
  const [nickname, setNickname] = useState('');
  const [emailid, setEmail] = useState('');
  const [passwordfield, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [inputLevel, setInputLevel] = useState('');
  const [invitationCode, setInvitationCode] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const API_DOMAIN = import.meta.env.VITE_SIGNUP_API_DOMAIN_NAME;
  const [isVerificationButtonDisabled, setIsVerificationButtonDisabled] = useState(false);
  const [showOtpScreen, setShowOtpScreen] = useState(false);
  const inputRefs = useRef([]);
  const [countdown, setCountdown] = useState(0);
  const [nicknameError, setNicknameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [passwordError, setPasswordError] = useState('');
  const [verificationError, setVerificationError] = useState('');
  const [showEmailExistsModal, setShowEmailExistsModal] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!showOtpScreen) {
      // If validation fails, the browser will show errors and this function won't run.
      // If we get here, the required fields are valid.
      console.log("Step 1 validated, moving to OTP screen");
      setShowOtpScreen(true);
      return; // Do not perform final submission yet.
    }
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // First, create Rocket.Chat account
      console.log('🚀 Creating Rocket.Chat account first...');
      const rcSignupResult = await rocketChatAPI.signup(emailid, passwordfield, nickname, nickname);
      
      if (rcSignupResult.success === false) {
        console.error('❌ Rocket.Chat signup failed:', rcSignupResult);
        
        // Check errorType for specific error handling
        if (rcSignupResult.errorType === 'error-email-already-exists' || 
            rcSignupResult.errorType === 'error-field-unavailable') {
          setShowEmailExistsModal(true);
        } else {
          // For other errors, show generic message
          alert(`Failed to create chat account: ${rcSignupResult.error || 'Please try again.'}`);
        }
        setLoading(false);
        return;
      }
      
      console.log('✅ Rocket.Chat account created successfully');

      // Now proceed with LMS signup
      console.log('🚀 Creating LMS account...');
      const response = await axios.post(`${API_DOMAIN}/register`, {
        username: nickname,
        email: emailid,
        password: passwordfield,
        role: 'USER',
        level: 'STUDENT',
        name: nickname,
        invitation: invitationCode,
        verification: verificationCode
      });
      console.log(inputUsername,
        emailid,
        passwordfield,
        inputLevel,
        nickname,
        invitationCode,
        verificationCode)

      console.log("register response", response)
      
      if (response.data.msg === 'Invitation Not Exist') {
        alert('Invalid invitation code. Please try again.');
        setSuccess('');
      } else if (response.data.msg === 'Success') {
        setError('');
        console.log('✅ LMS account created successfully');
        setTimeout(() => {
          window.alert('Signup successful! Both your LMS and chat accounts have been created. Please login.');
          navigate('/login');
        }, 1500);
      } else if (response.data?.msg) {
        alert(response.data.msg, "Please try again!!");
        setSuccess('');
      } else {
        alert('LMS signup failed. Please try again.');
        setSuccess('');
      }
    } catch (err) {
      console.error('❌ Signup error:', err);
      if (err.response?.data?.msg) {
        alert(err.response.data.msg + " Please try again.");
      } else {
        alert('Signup failed. Please try again.');
      }
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignup = async () => {
    try {
      console.log(`${API_DOMAIN}`)

      window.location.href = `${API_DOMAIN}/thirdParty/google`;
    } catch (err) {
      setError('Failed to initiate Google signup.');
    }
  };

  const handleMicrosoftSignup = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/microsoft`;
    } catch (err) {
      setError('Failed to initiate Microsoft signup.');
    }
  };

  const handleLinkedInSignup = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/linkedin`;
      if (response.data.code === "200" && response.data?.data) {
        window.location.href = response.data.data;
      }
    } catch (err) {
      setError('Failed to initiate LinkedIn signup.');
    }
  };

  const handleFacebookSignup = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/facebook`;
    } catch (err) {
      setError('Failed to initiate Facebook signup.');
    }
  };

  const handleChange = (setter) => (e) => {
    setter(e.target.value);
  };

  const handleRequestVerificationCode = async () => {
    if (!isValidEmail(emailid)) {
      setError('Please enter a valid email address');
      return;
    }

    try {
      setVerificationCode('')
      setLoading(true);
      
      const formData = new FormData();
      formData.append('email', emailid);

      const response = await axios.post(`${API_DOMAIN}/sendRegisterEmailVerification`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });

      console.log("Hi,", response);
      setCountdown(60);
      if (response.data.code === "200") {
        setSuccess('Verification code sent to your email');
        setIsVerificationButtonDisabled(true);
        // Start 60 second countdown
        setError(''); // Clear any existing errors
      }
      else if (response.data.code === "4020") {
        setError('User Email Already Exists');
        setSuccess('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send verification code');
      setSuccess('');
    } finally {
      setLoading(false);
    }
  };

  const isValidEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    let timer;
    if (countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else {
      setIsVerificationButtonDisabled(false);
    }
    return () => clearInterval(timer);
  }, [countdown]);

  const validateFirstStep = () => {
    // Clear all errors first
    setNicknameError('');
    setEmailError('');
    setPasswordError('');
    setError('');

    // Check fields in order of appearance
    if (!nickname) {
      setNicknameError('Please enter your nickname');
      return false;
    }

    if (!emailid) {
      setEmailError('Please enter your email');
      return false;
    } else if (!isValidEmail(emailid)) {
      setEmailError('Please enter a valid email address');
      return false;
    }

    if (!passwordfield) {
      setPasswordError('Please enter your password');
      return false;
    }

    if (!verificationCode) {
      setError('Please enter the verification code');
      return false;
    }

    return true;
  };



  const handleContinue = async () => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.post(`${API_DOMAIN}/validateRegisterEmailVerification`, null, {
        params: {
          email: emailid,
          code: verificationCode,
        },
      });

      console.log('API Response:', response.data);

      if (response.data.msg === 'Success') {
        setShowOtpScreen(true)
      } else {
        setError(response.data.msg || 'Verification failed. Please try again.');
      }
    } catch (err) {
      console.error('API Error:', err);
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // Update input handlers to clear only their specific error
  const handleNicknameChange = (e) => {
    setNickname(e.target.value);
    setNicknameError('');
  };

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setEmailError('');
  };

  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    setPasswordError('');
  };

  const handleVerificationChange = (e) => {
    setVerificationCode(e.target.value);
    setVerificationError('');
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-white text-gray-900 px-4">
      <div className="w-full max-w-[1500px] grid grid-cols-1 lg:grid-cols-[55%_45%] gap-10 rounded-xl overflow-hidden">
        {/* Left Section */}
        <div className="sp-2 flex flex-col items-center justify-center">
          <img src="/icons/login/login-img.png" alt="Coursistant UI" className="w-full h-[95%] object-cover rounded-2xl" />
        </div>

        {/* Right Section */}
        <div className="flex items-center justify-center p-8 ml-[14%] w-[512px]">
          <div className="w-full">
            <form onSubmit={handleSubmit}>
              {!showOtpScreen ? (
                <>
                  <div className="flex flex-col items-start justify-center">
                    <h2 className="text-4xl mt-2 font-900 mb-4">
                      Create an account 👋
                    </h2>
                    <p className="text-sm text-[#718096] mb-10">
                      Describe yourself as clearly so that there are no mistakes
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                    <button
                      type="button"
                      onClick={handleGoogleSignup}
                      className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-[14px] font-normal cursor-pointer"
                    >
                      <Icon icon="flat-color-icons:google" className="w-5 h-5" />
                      Sign up with Google
                    </button>
                    <button
                      type="button"
                      onClick={handleMicrosoftSignup}
                      className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-[14px] cursor-pointer"
                    >
                      <Icon icon="logos:microsoft-icon" className="w-5 h-5" />
                      Sign up with Microsoft
                    </button>
                    <button
                      type="button"
                      onClick={handleLinkedInSignup}
                      className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-[14px] font-normal cursor-pointer"
                    >
                      <Icon icon="logos:linkedin-icon" className="w-5 h-5" />
                      Sign up with Linkedin
                    </button>
                    <button
                      type="button"
                      onClick={handleFacebookSignup}
                      className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-[14px] font-normal cursor-pointer"
                    >
                      <Icon icon="logos:facebook" className="w-5 h-5" />
                      Sign up with Facebook
                    </button>
                  </div>
                  <div className="flex items-center gap-2 my-10">
                    <div className="flex-1 border-t border-[#E2E8F0]"></div>
                    <p className="text-xs text-[#2D3748]">Or Sign Up With Coursistant</p>
                    <div className="flex-1 border-t border-[#E2E8F0]"></div>
                  </div>
                  <div className="space-y-6">
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Enter nick name"
                        value={nickname}
                        onChange={handleNicknameChange}
                        required
                        className="w-full px-4 py-3 rounded-[10px] bg-white border border-gray-300 text-gray-900 text-sm focus:border-[#566FE8] focus:outline-none"
                      />
                      {nicknameError && <p className="text-red-500 text-xs mt-1 text-right">{nicknameError}</p>}
                    </div>

                    <div className="relative">
                      <input
                        type="email"
                        required
                        placeholder="Email address"
                        value={emailid}
                        onChange={handleEmailChange}
                        className="w-full px-4 py-3 rounded-[10px] bg-white border border-gray-300 text-gray-900 text-sm focus:border-[#566FE8] focus:outline-none"
                      />
                      {emailError && <p className="text-red-500 text-xs mt-1 text-right">{emailError}</p>}
                    </div>

                    <div className="relative">
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          placeholder="Password"
                          value={passwordfield}
                          onChange={handlePasswordChange}
                          className="w-full px-4 py-3 rounded-[10px] bg-white border border-gray-300 text-gray-900 text-sm focus:border-[#566FE8] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                        >
                          <Icon icon={showPassword ? 'eva:eye-fill' : 'eva:eye-off-fill'} width={20} height={20} />
                        </button>
                      </div>
                      {passwordError && <p className="text-red-500 text-xs mt-1 text-right">{passwordError}</p>}
                    </div>

                    <div className="relative">
                      <div className="relative">
                        <input
                          type="text"
                          placeholder="Enter the Verification Code"
                          value={verificationCode}
                          onChange={handleVerificationChange}
                          className="w-full px-4 py-3 rounded-[10px] bg-white border border-gray-300 text-gray-900 text-sm focus:border-[#566FE8] focus:outline-none"
                          required
                        />
                        <button
                          type="button"
                          onClick={handleRequestVerificationCode}
                          disabled={!isValidEmail(emailid) || countdown > 0}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#566FE8] text-xs font-medium disabled:opacity-50 cursor-pointer"
                        >
                          {countdown > 0 ? `Verify time: ${formatTime(countdown)}` : 'Verify Email'}
                        </button>
                      </div>
                      {error && <p className="text-red-500 text-xs mt-1 text-right">{error}</p>}
                      {success && <p className="text-green-500 text-xs mt-1 text-right">{success}</p>}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="w-full py-3 rounded-[15px] bg-[#566FE8] hover:bg-[#7F9CF5] text-white text-sm mt-8 cursor-pointer"
                    disabled={loading}
                    onClick={handleContinue}
                  >
                    {loading ? 'Loading...' : 'Continue'}
                  </button>
                </>
              ) : (
                <>
                  <a
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      setShowOtpScreen(false);
                    }}
                    className="block mb-5 text-gray-500 hover:text-gray-700"
                  >
                    ← Back to
                  </a>

                  <div className="flex flex-col items-start justify-center">
                    <h2 className="text-4xl mt-2 font-900 mb-4">
                      Create an account 👋
                    </h2>
                    <p className="text-sm text-[#718096] mb-3">
                      Type your invitation code to join
                    </p>
                  </div>

                  <div className="space-y-3">
                    <input
                      type="text"
                      placeholder="Enter the invitation code"
                      value={invitationCode}
                      onChange={(e) => setInvitationCode(e.target.value)}
                      required
                      className="w-full px-4 mb-100 mt-5 py-3 rounded-[15px] bg-white border border-gray-300 text-gray-900 text-sm focus:border-[#566FE8] focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 mt-10 rounded-[15px] bg-[#566FE8] hover:bg-[#7F9CF5] text-white text-sm cursor-pointer"
                    disabled={loading}
                  >
                    {loading ? 'Loading...' : 'Complete Signup'}
                  </button>
                </>
              )}
            </form>

            <p className="text-sm text-center mt-6 mb-5">
              Already registered?
              <a href="/login" className="text-[#566FE8] ml-1 hover:underline">
                Sign in
              </a>
            </p>
          </div>
        </div>
      </div>

      {/* Email/Username Exists Modal */}
      {showEmailExistsModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4 text-center">
            <h3 className="text-xl font-semibold text-red-600 mb-4">
              Account Already Exists
            </h3>
            <p className="text-gray-700 mb-4">
              The email <strong>{emailid}</strong> or username <strong>{nickname}</strong> is already registered in our system.
            </p>
            <p className="text-gray-600 mb-6">
              Please try logging in instead, or use different credentials.
            </p>
            <div className="flex gap-3 justify-center">
              <button
                onClick={() => setShowEmailExistsModal(false)}
                className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                Try Different Credentials
              </button>
              <button
                onClick={() => {
                  setShowEmailExistsModal(false);
                  navigate('/login');
                }}
                className="px-6 py-2 bg-[#566FE8] text-white rounded-lg hover:bg-[#7F9CF5] transition-colors"
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
