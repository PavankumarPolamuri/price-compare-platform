/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaEnvelope,
  FaLock,
  FaCalendarAlt,
  FaMapMarkerAlt,
  FaTransgender,
  FaEye,
  FaEyeSlash
} from "react-icons/fa";
import { motion } from "framer-motion";
import "./AuthForm.css";
import Navbar from "../components/Navbar";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

// ================== AuthLayout Component ==================
const AuthLayout = ({ children, imageUrl }) => (
  <div className="auth-card">
    <div className="auth-form-section">{children}</div>
    <div className="auth-illustration-section">
      <img
        src={imageUrl}
        alt="Authentication Illustration"
        className="illustration-image"
        onError={(e) => {
          e.target.onerror = null;
          e.target.src = "/assets/images/login.png";
        }}
      />
    </div>
  </div>
);

// ================== Social Login Buttons ==================
const SocialLogins = () => (
  <>
    <div className="divider">Or with</div>
    <div className="social-logins">
      {/* Google Login */}
      <button className="social-btn" aria-label="Login with Google">
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/c/c1/Google_%22G%22_logo.svg/1200px-Google_%22G%22_logo.svg.png"
          alt="Google"
          width={24}
          height={24}
        />
      </button>

      {/* Facebook Login */}
      <button className="social-btn" aria-label="Login with Facebook">
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/0/05/Facebook_Logo_%282019%29.png"
          alt="Facebook"
          width={24}
          height={24}
        />
      </button>

      {/* Apple Login */}
      <button className="social-btn" aria-label="Login with Apple">
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/f/fa/Apple_logo_black.svg"
          alt="Apple"
          width={24}
          height={24}
        />
      </button>
    </div>
  </>
);

// ================== Main Authentication Component ==================
const API_URL = "http://127.0.0.1:8000/api/auth";

const Authentication = () => {
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [showForgot, setShowForgot] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [profilePreview, setProfilePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);

  const [form, setForm] = useState({
    fullname: "",
    gender: "",
    dob: "",
    address: "",
    email: "",
    password: "",
    confirmPassword: "",
    profile: null,
    otp: "",
    newPassword: "",
    confirmNewPassword: "",
  });

  const [errors, setErrors] = useState({});

  // Fetch registration settings on component mount
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const response = await axios.get("http://127.0.0.1:8000/api/settings/public");
        setRegistrationEnabled(response.data.registrationEnabled !== false);
      } catch (error) {
        console.error("Error fetching settings:", error);
        // Default to enabled if fetch fails
        setRegistrationEnabled(true);
      }
    };
    fetchSettings();
  }, []);

  const toggleForm = () => {
    setIsLogin(!isLogin);
    setShowForgot(false);
    setOtpSent(false);
    setProfilePreview(null);
    setShowPassword(false);
    setForm({
      fullname: "",
      gender: "",
      dob: "",
      address: "",
      email: "",
      password: "",
      confirmPassword: "",
      profile: null,
      otp: "",
      newPassword: "",
      confirmNewPassword: "",
    });
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profile") {
      setForm({ ...form, profile: files[0] });
      if (files[0]) setProfilePreview(URL.createObjectURL(files[0]));
    } else {
      setForm({ ...form, [name]: value });
    }
    setErrors({ ...errors, [name]: undefined });
  };

  const validate = () => {
    const err = {};
    if (!isLogin && !showForgot) {
      if (!form.fullname.trim()) err.fullname = "Full name is required";
      if (!form.gender) err.gender = "Gender is required";
      if (!form.dob) err.dob = "Date of birth is required";
      if (!form.address.trim()) err.address = "Address is required";
      if (!form.profile) err.profile = "Profile picture is required";
      if (!form.password) err.password = "Password is required";
      else if (form.password.length < 8) err.password = "Password must be at least 8 characters";
      if (!form.confirmPassword) err.confirmPassword = "Confirm password is required";
      else if (form.password !== form.confirmPassword) err.confirmPassword = "Passwords do not match";
    } else if (showForgot) {
      if (!form.email) err.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(form.email)) err.email = "Email is invalid";
      if (otpSent) {
        if (!form.otp) err.otp = "OTP is required";
        if (!form.newPassword) err.newPassword = "New password is required";
        if (!form.confirmNewPassword) err.confirmNewPassword = "Confirm password is required";
        if (form.newPassword && form.confirmNewPassword && form.newPassword !== form.confirmNewPassword)
          err.confirmNewPassword = "Passwords do not match";
      }
    } else {
      if (!form.email) err.email = "Email is required";
      else if (!/\S+@\S+\.\S+/.test(form.email)) err.email = "Email is invalid";
      if (!form.password) err.password = "Password is required";
    }
    return err;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);

    try {
      if (showForgot) {
        if (!otpSent) {
          await axios.post(`${API_URL}/reset-request`, { email: form.email });
          toast.success(`OTP sent to ${form.email}`);
          setOtpSent(true);
        } else {
          await axios.post(`${API_URL}/reset-password`, {
            email: form.email,
            otp: form.otp,
            new_password: form.newPassword
          });
          toast.success("Password reset successful!");
          setTimeout(() => {
            setShowForgot(false);
            setIsLogin(true);
            setForm({
              fullname: "",
              gender: "",
              dob: "",
              address: "",
              email: "",
              password: "",
              confirmPassword: "",
              profile: null,
              otp: "",
              newPassword: "",
              confirmNewPassword: "",
            });
            setOtpSent(false);
            navigate("/auth");
          }, 1500);
        }
      } else if (isLogin) {
        const res = await axios.post(`${API_URL}/login`, {
          email: form.email,
          password: form.password
        });
        toast.success("Login successful!");
        // Clear admin authentication flags when regular user logs in
        localStorage.removeItem("adminToken");
        localStorage.removeItem("isAdminAuthenticated");
        localStorage.setItem("user", JSON.stringify(res.data.user));
        
        // Set currentUser to user's email for comparison history
        const userEmail = res.data.user?.email || form.email;
        localStorage.setItem("currentUser", userEmail);
        
        // Dispatch custom event to notify other components of user change
        window.dispatchEvent(new CustomEvent("userChanged"));

        const token = res.data.access_token || res.data.token;
         if (token) {
          localStorage.setItem("jwt_token", token);
          localStorage.setItem("token", token); // keep both for safety
          console.log("✅ JWT stored:", token);
         } else {
         console.warn("⚠️ No token found in response");
         }

        setTimeout(() => navigate("/home", { state: { user: res.data.user } }), 1500);
      } else {
        // Check if registration is enabled
        if (!registrationEnabled) {
          toast.error("User registration is currently disabled by administrator");
          setLoading(false);
          return;
        }

        const formData = new FormData();
        formData.append("fullname", form.fullname);
        formData.append("gender", form.gender);
        formData.append("dob", form.dob);
        formData.append("address", form.address);
        formData.append("email", form.email);
        formData.append("password", form.password);
        if (form.profile) formData.append("profile", form.profile);

        await axios.post(`${API_URL}/signup`, formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
        // Clear admin authentication flags when regular user signs up
        localStorage.removeItem("adminToken");
        localStorage.removeItem("isAdminAuthenticated");
        // Set currentUser to user's email for comparison history
        localStorage.setItem("currentUser", form.email.toLowerCase());
        // Dispatch custom event to notify other components of user change
        window.dispatchEvent(new CustomEvent("userChanged"));
        toast.success("Signup successful!");
        setTimeout(() => toggleForm(), 1500);
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const togglePassword = () => setShowPassword(!showPassword);

  const passwordStrength = (password) => {
    if (!password) return "";
    if (password.length < 8) return "Weak";
    if (/[A-Z]/.test(password) && /\d/.test(password)) return "Strong";
    return "Medium";
  };

  // ================== Dynamic Illustration Logic ==================
  const getAuthImage = () => {
    if (showForgot) {
      return otpSent
        ? "/assets/images/forget password.png"
        : "/assets/images/forgot password.png";
    }
    return isLogin
      ? "/frontend/public/assets/images/login.png"
      : "/assets/images/signup.png";
  };

  return (
    <>
      <Navbar />
      <motion.div
        className="auth-bg"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ type: "tween", ease: "anticipate", duration: 0.5 }}
      >
        <AuthLayout imageUrl={getAuthImage()}>
          <form className={`auth-form ${!isLogin ? "signup-width" : ""}`} onSubmit={handleSubmit} noValidate>
            {!showForgot ? (
              <>
                <h2 className="auth-title">{isLogin ? "User Login" : "User Sign In"}</h2>
                <p className="auth-desc">{isLogin ? "Access your account" : "Fill all details to register"}</p>

                {/* Sign Up Fields */}
                {!isLogin && (
                  <>
                    <div className="input-group">
                      <FaUser className="icon" />
                      <input
                        type="text"
                        name="fullname"
                        placeholder="Full Name"
                        value={form.fullname}
                        onChange={handleChange}
                        className={errors.fullname ? "input-error" : ""}
                      />
                    </div>
                    {errors.fullname && <div className="error">{errors.fullname}</div>}

                    <div className="input-group">
                      <FaTransgender className="icon" />
                      <select
                        name="gender"
                        value={form.gender}
                        onChange={handleChange}
                        className={errors.gender ? "input-error" : ""}
                      >
                        <option value="">Select Gender</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                    {errors.gender && <div className="error">{errors.gender}</div>}

                    <div className="input-group">
                      <FaCalendarAlt className="icon" />
                      <input
                        type="date"
                        name="dob"
                        value={form.dob}
                        onChange={handleChange}
                        className={errors.dob ? "input-error" : ""}
                      />
                    </div>
                    {errors.dob && <div className="error">{errors.dob}</div>}

                    <div className="input-group">
                      <FaMapMarkerAlt className="icon" />
                      <input
                        type="text"
                        name="address"
                        placeholder="Address"
                        value={form.address}
                        onChange={handleChange}
                        className={errors.address ? "input-error" : ""}
                      />
                    </div>
                    {errors.address && <div className="error">{errors.address}</div>}

                    <div className="profile-upload">
                      {profilePreview ? (
                        <img src={profilePreview} alt="Profile Preview" className="profile-preview" />
                      ) : (
                        <span>Upload Profile Picture</span>
                      )}
                      <input type="file" name="profile" accept="image/*" onChange={handleChange} />
                    </div>
                    {errors.profile && <div className="error">{errors.profile}</div>}
                  </>
                )}

                {/* Email & Password */} 
                <div className="input-group">
                  <FaEnvelope className="icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    className={errors.email ? "input-error" : ""}
                  />
                </div>
                {errors.email && <div className="error">{errors.email}</div>}

                <div className="input-group">
                  <FaLock className="icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Password"
                    value={form.password}
                    onChange={handleChange}
                    className={errors.password ? "input-error" : ""}
                  />
                  <span className="password-toggle" onClick={togglePassword}>
                    {showPassword ? <FaEyeSlash /> : <FaEye />}
                  </span>
                </div>
                {errors.password && <div className="error">{errors.password}</div>}

                {!isLogin && form.password && (
                  <div className={`password-strength ${passwordStrength(form.password).toLowerCase()}`}>
                    Strength: {passwordStrength(form.password)}
                  </div>
                )}

                {!isLogin && (
                  <div className="input-group">
                    <FaLock className="icon" />
                    <input
                      type={showPassword ? "text" : "password"}
                      name="confirmPassword"
                      placeholder="Confirm Password"
                      value={form.confirmPassword}
                      onChange={handleChange}
                      className={errors.confirmPassword ? "input-error" : ""}
                    />
                  </div>
                )}
                {errors.confirmPassword && <div className="error">{errors.confirmPassword}</div>}

               <button className="auth-btn" type="submit" disabled={loading}>
                {loading ? (
                <>
                <div className="spinner"></div>
                <span style={{ marginLeft: "8px" }}>
                {isLogin ? "Logging In..." : "Signing Up..."}
                </span>
                </>
                ) : (
                isLogin ? "User Login" : "User Sign In"
                )}
                </button>


                <SocialLogins />

                <p className="switch-link">
                  {isLogin ? (
                    <>
                      {registrationEnabled ? (
                        <>
                          Don't have an account? <span onClick={toggleForm}>Create Account</span> |{" "}
                        </>
                      ) : (
                        <>
                          <span style={{ color: "#ef4444", fontSize: "14px" }}>
                            Registration is currently disabled
                          </span> |{" "}
                        </>
                      )}
                      <span onClick={() => setShowForgot(true)}>Forgot Password?</span>
                    </>
                  ) : (
                    <>
                      Already have an account? <span onClick={toggleForm}>User Login</span>
                    </>
                  )}
                </p>
              </>
            ) : (
              <>
                {/* Forgot Password Form */}
                <h2 className="auth-title">Reset Password</h2>
                <p className="auth-desc">Enter your email to receive OTP</p>

                <div className="input-group">
                  <FaEnvelope className="icon" />
                  <input
                    type="email"
                    name="email"
                    placeholder="Email Address"
                    value={form.email}
                    onChange={handleChange}
                    className={errors.email ? "input-error" : ""}
                  />
                </div>
                {errors.email && <div className="error">{errors.email}</div>}

                {otpSent && (
                  <>
                    <div className="input-group otp-group">
                      <FaLock className="icon" />
                      <input
                        type="text"
                        name="otp"
                        placeholder="Enter OTP"
                        value={form.otp}
                        onChange={handleChange}
                        className={errors.otp ? "input-error" : ""}
                      />
                    </div>
                    {errors.otp && <div className="error">{errors.otp}</div>}

                    <div className="input-group">
                      <FaLock className="icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="newPassword"
                        placeholder="New Password"
                        value={form.newPassword}
                        onChange={handleChange}
                        className={errors.newPassword ? "input-error" : ""}
                      />
                      <span className="password-toggle" onClick={togglePassword}>
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </span>
                    </div>
                    {errors.newPassword && <div className="error">{errors.newPassword}</div>}

                    <div className="input-group">
                      <FaLock className="icon" />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="confirmNewPassword"
                        placeholder="Confirm New Password"
                        value={form.confirmNewPassword}
                        onChange={handleChange}
                        className={errors.confirmNewPassword ? "input-error" : ""}
                      />
                    </div>
                    {errors.confirmNewPassword && <div className="error">{errors.confirmNewPassword}</div>}
                  </>
                )}

                <button className="auth-btn" type="submit" disabled={loading}>
                {loading ? (
                <div className="button-spinner">
                <div className="spinner"></div>
                <span>{otpSent ? "Resetting..." : "Sending OTP"}</span>
                </div>
                ) : (
                otpSent ? "Reset Password" : "Send OTP"
                 )}
                </button>


                <p className="switch-link">
                  <span onClick={() => { setShowForgot(false); toggleForm(); }}>Back to User Login</span>
                </p>
              </>
            )}
          </form>
        </AuthLayout>

        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </motion.div>
    </>
  );
};

export default Authentication;