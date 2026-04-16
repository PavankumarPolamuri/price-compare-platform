import API from "./api";

// ---------------- Admin Signin ----------------
export const adminSignin = async (name, email, registrationKey) => {
  try {
    const res = await API.post("/api/admin/signin", {
      name,
      email,
      registration_key: registrationKey
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "Admin signin failed" };
  }
};

// ---------------- Admin Login ----------------
export const adminLogin = async (registrationKey) => {
  try {
    const res = await API.post("/api/admin/login", {
      registration_key: registrationKey
    });
    return res.data;
  } catch (err) {
    throw err.response?.data || { detail: "Admin login failed" };
  }
};

