import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useEffect } from 'react';
import { Icon } from '@iconify/react';
import { useAuth } from "../../contexts/AuthContext";
import { useTranslation } from 'react-i18next';  //Used for multi-language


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
  const API_DOMAIN = import.meta.env.VITE_SIGNUP_API_DOMAIN_NAME;
  const { user, login, logout } = useAuth();


  const navigate = useNavigate();

  //used for multi-language
  const { t } = useTranslation("auth");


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
      window.location.href = `${API_DOMAIN}/thirdParty/microsoft`;
    } catch (err) {
      console.error("Error getting Micorsoft login URL:", error);
      setError(t("errors.microsoft"));
    }
  };

  const handleLinkedInLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/linkedin`;
      console.log("linkedinapi", response)
      if (response.data.code === "200" && response.data?.data) {
        window.location.href = response.data.data;
      }
    } catch (err) {
      console.error("Error getting LinkedIn login URL:", error);
      setError(t("errors.linkedIn"));
    }
  };

  const handleGoogleLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/google`;
    } catch (err) {
      console.error("Error getting Google login URL:", error);
      setError(t("errors.microsoft"));
    }
  };

  const handleFacebookLogin = async () => {
    try {
      window.location.href = `${API_DOMAIN}/thirdParty/facebook`;
    } catch (err) {
      console.error("Error getting Facebook login URL:", error);
      setError(t("errors.facebook"));
    }
  };





  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    setFieldErrors({}); // ✅ 清掉旧的字段错误

    try {
      console.log('API_DOMAIN =', API_DOMAIN);
      const response = await axios.post(`${API_DOMAIN}/login`, {
        email: emailid,
        password,
        role: 'USER'
      }/*, { withCredentials: true } */); // 如需拿到 refreshToken Cookie，可打开

      console.log('login raw payload =', JSON.stringify(response?.data, null, 2));

      // 1) 必改密码分支（后端 mustChangePassword=true）
      if (response?.data?.data) {
        const rawMustChange =
          response?.data?.data?.mustChangePassword ??
          response?.data?.mustChangePassword;
        const mustChange = rawMustChange === true;

        if (mustChange) {
          const formData = new FormData();
          formData.append('email', emailid);
          await axios.post(`${API_DOMAIN}/sendResetEmailVerification`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          try { localStorage.removeItem('account'); } catch { }
          try { logout?.(); } catch { }
          navigate('/forgotpassword?forced=1&email=' + encodeURIComponent(emailid), { replace: true });
          return;
        }
      }

      // 2) ✅ 成功条件（两种形态都支持）
      const hasToken = !!response?.data?.data?.accessToken;
      const okByCode =
        (response?.data?.code === '200' || response?.status === 200) &&
        (response?.data?.msg?.toLowerCase?.() === 'success' || response?.data?.success === true);

      if (hasToken || okByCode) {
        if (hasToken) setToken(response.data.data.accessToken);
        setFieldErrors({});                 // ✅ 再清一次，确保红字不残留
        setError('');
        setSuccess(response?.data?.msg || 'Success'); // ✅ 后端字段是 msg

        // 交给全局（里头会存 localStorage('user')）
        login(response?.data?.data || {});
        console.log('✅ Login success, navigating to /');
        navigate('/');
        return;                              // ✅ 别漏了 return
      }

      // 3) 业务错误码
      if (response?.data?.code === '6001') {
        setFieldErrors({ password: t("errors.accountLocked") });
      } else if (response?.data?.code === '4021') {
        setFieldErrors({ email: t("errors.userNotExist") });
      } else if (response?.data?.code === '6003') {
        setFieldErrors({ password: t("errors.passwordMismatch") });
      } else {
        setError(t("errors.unexpected"));
      }
    } catch (err) {
      console.log('Login Failed', err);
      setFieldErrors({ password: t("errors.unexpected") });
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
          <h2 className="text-3xl sm:text-4xl mb-6 text-gray-800">
            {t("login.title")}
          </h2>
          <p className="text-sm text-[#718096] mb-12">
            {t("login.subtitle")}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
            <button onClick={handleGoogleLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="flat-color-icons:google" className="w-5 h-5" />
              {t("login.socialGoogle")}
            </button>
            <button onClick={handleMicrosoftLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="logos:microsoft-icon" className="w-5 h-5" />
              {t("login.socialMicrosoft")}
            </button>
            <button onClick={handleLinkedInLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="logos:linkedin-icon" className="w-5 h-5" />
              {t("login.socialLinkedIn")}
            </button>
            <button onClick={handleFacebookLogin} className="flex items-center justify-center gap-2 bg-[#F3F4F8] text-black py-3 rounded-lg text-sm font-normal cursor-pointer">
              <Icon icon="logos:facebook" className="w-5 h-5" />
              {t("login.socialFacebook")}
            </button>
          </div>

          <div className="flex items-center gap-2 my-4">
            <div className="flex-1 border-t border-[#E2E8F0]"></div>
            <p className="text-xs text-[#2D3748]">{t("login.dividerText")}</p>
            <div className="flex-1 border-t border-[#E2E8F0]"></div>
          </div>

          <form className="space-y-4 mt-6" onSubmit={handleSubmit}>
            <input
              value={emailid}
              onChange={handleEmailChange}
              placeholder={t("login.emailPlaceholder")}
              className={`w-full px-4 py-3 rounded-lg bg-white border text-gray-900 text-sm focus:outline-none mb-6 ${getFieldError('email') ? 'border-red-500' : 'border-gray-300 focus:border-[#566FE8]'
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
                placeholder={t("login.passwordPlaceholder")}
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
                {t("login.rememberForDays")}
              </label>
              <a href="/forgotpassword" className=" text-[14px] text-[#566FE8] text-sm hover:underline">
                {t("login.forgotPassword")}
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg bg-[#566FE8] hover:bg-[#7F9CF5] text-white text-sm mt-8 cursor-pointer"
            >
              {t("login.logIn")}
            </button>
          </form>

          <p className="text-sm text-center mt-6">
            {t("login.noAccount")}
            <a href="/signup" className="text-[#566FE8] text-sm ml-1" onClick={handleSignUpClick}>{t("login.signUp")}</a>
          </p>
        </div>
      </div>
    </div>
  );
}
