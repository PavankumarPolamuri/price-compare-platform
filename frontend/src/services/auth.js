import API from "./api";

// ---------------- Login ----------------
export const loginUser = async (email, password) => {
  try {
    const res = await API.post("/api/auth/login", { email, password });
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "Login failed" };
  }
};

// ---------------- Signup ----------------
export const signupUser = async (form) => {
  try {
    const formData = new FormData();
    formData.append("fullname", form.fullname || "");
    formData.append("gender", form.gender || "");
    formData.append("dob", form.dob || "");
    formData.append("address", form.address || "");
    formData.append("email", (form.email || "").toLowerCase());
    formData.append("password", form.password || "");
    if (form.profile) {
      formData.append("profile", form.profile);
    }

    const res = await API.post("/api/auth/signup", formData);
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "Signup failed" };
  }
};

// ---------------- Send OTP ----------------
export const sendOtp = async (email) => {
  try {
    const res = await API.post("/api/auth/reset-request", { email });
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "Failed to send OTP" };
  }
};

// ---------------- Verify OTP ----------------
export const verifyOtp = async (email, otp) => {
  try {
    const res = await API.post("/api/auth/reset-verify", { email, otp });
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "OTP verification failed" };
  }
};

// ---------------- Reset Password ----------------
export const resetPassword = async (email, otp, newPassword) => {
  try {
    const res = await API.post("/api/auth/reset-password", { email, otp, new_password: newPassword });
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "Password reset failed" };
  }
};
