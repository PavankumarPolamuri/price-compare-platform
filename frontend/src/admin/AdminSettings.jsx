/* eslint-disable no-unused-vars */
import React, { useState, useEffect } from "react";
import apiClient from "./apiClient";
import {
  FaSave,
  FaDatabase,
  FaShieldAlt,
  FaCheckCircle,
  FaTimes,
  FaSync,
  FaUserPlus,
} from "react-icons/fa";

// Toast Component
const Toast = ({ message, type, onClose }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, 4000);
    return () => clearTimeout(timer);
  }, [onClose]);

  const isSuccess = type === "success";
  const color = isSuccess ? "#10b981" : "#ef4444";
  const icon = isSuccess ? <FaCheckCircle size={18} /> : <FaTimes size={18} />;

  return (
    <div
      style={{
        position: "fixed",
        bottom: "30px",
        left: "50%",
        marginLeft: "-175px",
        width: "350px",
        maxWidth: "90vw",
        backgroundColor: "rgba(255, 255, 255, 0.95)",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        padding: "16px 20px",
        borderRadius: "16px",
        boxShadow:
          "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04), 0 0 0 1px rgba(0,0,0,0.05)",
        display: "flex",
        alignItems: "center",
        gap: "15px",
        zIndex: 9999,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "36px",
          height: "36px",
          borderRadius: "50%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
          backgroundColor: `${color}20`,
          color: color,
        }}
      >
        {icon}
      </div>
      <span
        style={{
          color: "#1e293b",
          fontSize: "14px",
          fontWeight: "600",
          flexGrow: 1,
        }}
      >
        {message}
      </span>
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          height: "3px",
          opacity: 0.7,
          backgroundColor: color,
          width: "100%",
        }}
      />
    </div>
  );
};

const AdminSettings = () => {
  const [settings, setSettings] = useState({
    registrationEnabled: true,
    maxUploadSize: 10,
    enableRateLimiting: true,
    apiRateLimit: 100,
    maxUsersPerIP: 5,
    autoBackup: true,
    backupFrequency: "daily",
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [toast, setToast] = useState({
    show: false,
    message: "",
    type: "success",
  });

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
  };

  useEffect(() => {
    const fetchSettings = async () => {
      setLoading(true);
      try {
        const response = await apiClient.get("/api/admin/settings");
        if (response.data.settings) {
          setSettings(response.data.settings);
          setHasUnsavedChanges(false);
          setLastSaved(new Date());
          setIsInitialLoad(false);
        }
      } catch (error) {
        console.error("Failed to fetch settings:", error);
        setToast({ show: true, message: "Failed to load settings", type: "error" });
      } finally {
        setLoading(false);
      }
    };
    fetchSettings();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  const handleSave = async () => {
    setSaving(true);
    try {
      console.log("Manual save - sending settings:", settings);
      const response = await apiClient.put("/api/admin/settings", settings);
      console.log("Manual save response:", response);
      console.log("Manual save response data:", response.data);
      
      // Check if response is successful (status 200-299)
      if (response.status >= 200 && response.status < 300) {
        setHasUnsavedChanges(false);
        setLastSaved(new Date());
        const message = response.data?.message || "Settings saved successfully!";
        showToast(message, "success");
      } else {
        throw new Error("Invalid response status");
      }
    } catch (error) {
      console.error("Settings save error:", error);
      console.error("Error response:", error.response);
      
      let errorMessage = "Failed to save settings. Please try again.";
      
      if (error.response) {
        // Server responded with error
        if (error.response.data) {
          errorMessage = error.response.data.detail || error.response.data.message || errorMessage;
        } else if (error.response.status === 404) {
          errorMessage = "Settings endpoint not found. Please check server connection.";
        } else if (error.response.status === 503) {
          errorMessage = "Database connection failed. Please try again later.";
        } else if (error.response.status === 401) {
          errorMessage = "Authentication failed. Please login again.";
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = "No response from server. Please check your connection.";
      } else {
        // Error setting up the request
        errorMessage = error.message || errorMessage;
      }
      
      showToast(errorMessage, "error");
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (key, value) => {
    setSettings((prev) => {
      const newSettings = { ...prev, [key]: value };
      // Mark as having unsaved changes if different from current
      if (prev[key] !== value) {
        console.log(`Setting changed: ${key} from ${prev[key]} to ${value}`);
        setHasUnsavedChanges(true);
      }
      return newSettings;
    });
  };

  const SettingCard = ({ icon, title, description, children }) => (
    <div
      onClick={(e) => {
        // Only stop propagation if clicking on the card itself, not on input fields
        if (e.target === e.currentTarget) {
          e.stopPropagation();
        }
      }}
      style={{
        backgroundColor: "#fff",
        borderRadius: "16px",
        padding: "24px",
        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)",
        border: "1px solid #e2e8f0",
        marginBottom: "24px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "16px" }}>
        <div
          style={{
            width: "40px",
            height: "40px",
            borderRadius: "10px",
            backgroundColor: "#6366f120",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#6366f1",
          }}
        >
          {icon}
        </div>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: "700", color: "#1e293b" }}>
            {title}
          </h3>
          {description && (
            <p style={{ margin: "4px 0 0 0", fontSize: "14px", color: "#64748b" }}>
              {description}
            </p>
          )}
        </div>
      </div>
      {children}
    </div>
  );

  const ToggleSwitch = ({ label, checked, onChange, description }) => (
    <div style={{ marginBottom: "20px" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div>
          <label
            style={{
              fontSize: "15px",
              fontWeight: "600",
              color: "#1e293b",
              cursor: "pointer",
              display: "block",
              marginBottom: "4px",
            }}
          >
            {label}
          </label>
          {description && (
            <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>{description}</p>
          )}
        </div>
        <button
          onClick={() => onChange(!checked)}
          style={{
            width: "52px",
            height: "28px",
            borderRadius: "9999px",
            backgroundColor: checked ? "#10b981" : "#d1d5db",
            border: "none",
            cursor: "pointer",
            position: "relative",
            padding: 0,
          }}
        >
          <div
            style={{
              width: "24px",
              height: "24px",
              borderRadius: "50%",
              backgroundColor: "#fff",
              boxShadow: "0 2px 4px rgba(0,0,0,0.2)",
              position: "absolute",
              top: "2px",
              left: checked ? "24px" : "2px",
            }}
          />
        </button>
      </div>
    </div>
  );

  const InputField = React.memo(({ label, value, onChange, type = "text", unit, description }) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const inputRef = React.useRef(null);
    const wasFocusedRef = React.useRef(false);
    
    // Track if input was focused before re-render
    React.useEffect(() => {
      if (inputRef.current && document.activeElement === inputRef.current) {
        wasFocusedRef.current = true;
      }
    });
    
    // Restore focus after value change if it was previously focused
    React.useEffect(() => {
      if (wasFocusedRef.current && inputRef.current && document.activeElement !== inputRef.current) {
        // Store scroll position
        const scrollY = window.scrollY;
        // Use setTimeout to ensure this runs after React's render cycle
        setTimeout(() => {
          if (inputRef.current) {
            // Prevent scroll when focusing
            inputRef.current.focus({ preventScroll: true });
            // Restore cursor position
            const length = inputRef.current.value.length;
            inputRef.current.setSelectionRange(length, length);
            // Restore scroll position
            window.scrollTo(0, scrollY);
          }
        }, 0);
      }
    }, [value]);
    
    return (
      <div style={{ marginBottom: "20px" }} onClick={(e) => e.stopPropagation()}>
        <label
          style={{
            fontSize: "15px",
            fontWeight: "600",
            color: "#1e293b",
            display: "block",
            marginBottom: "8px",
          }}
        >
          {label}
          {unit && <span style={{ color: "#64748b", marginLeft: "4px" }}>({unit})</span>}
        </label>
        {description && (
          <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#64748b" }}>{description}</p>
        )}
        <input
          ref={inputRef}
          type={type}
          value={value}
          onChange={(e) => {
            // Preserve scroll position
            const scrollY = window.scrollY;
            const newValue = type === "number" ? parseFloat(e.target.value) || 0 : e.target.value;
            wasFocusedRef.current = true; // Mark as focused before onChange
            onChange(newValue);
            // Restore scroll position after state update
            setTimeout(() => {
              window.scrollTo(0, scrollY);
            }, 0);
          }}
          onFocus={(e) => {
            setIsFocused(true);
            wasFocusedRef.current = true;
            e.target.style.borderColor = "#6366f1";
          }}
          onBlur={(e) => {
            setIsFocused(false);
            wasFocusedRef.current = false;
            e.target.style.borderColor = "#d1d5db";
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.target.focus({ preventScroll: true });
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            e.target.focus({ preventScroll: true });
          }}
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: "8px",
            border: `1px solid ${isFocused ? "#6366f1" : "#d1d5db"}`,
            fontSize: "15px",
            outline: "none",
          }}
        />
      </div>
    );
  });

  const SelectField = React.memo(({ label, value, onChange, options, description }) => {
    const [isFocused, setIsFocused] = React.useState(false);
    const selectRef = React.useRef(null);
    const wasFocusedRef = React.useRef(false);
    
    // Track if select was focused before re-render
    React.useEffect(() => {
      if (selectRef.current && document.activeElement === selectRef.current) {
        wasFocusedRef.current = true;
      }
    });
    
    // Restore focus after value change if it was previously focused
    React.useEffect(() => {
      if (wasFocusedRef.current && selectRef.current && document.activeElement !== selectRef.current) {
        // Store scroll position
        const scrollY = window.scrollY;
        // Use setTimeout to ensure this runs after React's render cycle
        setTimeout(() => {
          if (selectRef.current) {
            // Prevent scroll when focusing
            selectRef.current.focus({ preventScroll: true });
            // Restore scroll position
            window.scrollTo(0, scrollY);
          }
        }, 0);
      }
    }, [value]);
    
    return (
      <div style={{ marginBottom: "20px" }} onClick={(e) => e.stopPropagation()}>
        <label
          style={{
            fontSize: "15px",
            fontWeight: "600",
            color: "#1e293b",
            display: "block",
            marginBottom: "8px",
          }}
        >
          {label}
        </label>
        {description && (
          <p style={{ margin: "0 0 8px 0", fontSize: "13px", color: "#64748b" }}>{description}</p>
        )}
        <select
          ref={selectRef}
          value={value}
          onChange={(e) => {
            // Preserve scroll position
            const scrollY = window.scrollY;
            wasFocusedRef.current = true; // Mark as focused before onChange
            onChange(e.target.value);
            // Restore scroll position after state update
            setTimeout(() => {
              window.scrollTo(0, scrollY);
            }, 0);
          }}
          onFocus={(e) => {
            setIsFocused(true);
            wasFocusedRef.current = true;
            e.target.style.borderColor = "#6366f1";
          }}
          onBlur={(e) => {
            setIsFocused(false);
            wasFocusedRef.current = false;
            e.target.style.borderColor = "#d1d5db";
          }}
          onClick={(e) => {
            e.stopPropagation();
            e.target.focus({ preventScroll: true });
          }}
          onMouseDown={(e) => {
            e.stopPropagation();
            e.target.focus({ preventScroll: true });
          }}
          style={{
            width: "100%",
            padding: "10px 14px",
            borderRadius: "8px",
            border: `1px solid ${isFocused ? "#6366f1" : "#d1d5db"}`,
            fontSize: "15px",
            outline: "none",
            backgroundColor: "#fff",
            cursor: "pointer",
          }}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    );
  });

  return (
    <div
      style={{
        padding: "40px 5%",
        backgroundColor: "#f8fafc",
        minHeight: "100vh",
        fontFamily: "'Inter', sans-serif",
      }}
    >
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast((prev) => ({ ...prev, show: false }))}
        />
      )}

      <div
        style={{ maxWidth: "1000px", margin: "0 auto" }}
      >
        <div style={{ marginBottom: "32px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h2
                style={{
                  fontSize: "32px",
                  fontWeight: "800",
                  color: "#0f172a",
                  margin: "0 0 8px 0",
                  letterSpacing: "-0.025em",
                }}
              >
                System Settings
              </h2>
              <p style={{ fontSize: "16px", color: "#64748b", margin: 0 }}>
                Configure system-wide settings and preferences
              </p>
            </div>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "8px" }}>
              {hasUnsavedChanges && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 16px",
                    backgroundColor: "#fef3c7",
                    borderRadius: "8px",
                    border: "1px solid #fbbf24",
                  }}
                >
                  <span style={{ fontSize: "14px", color: "#92400e", fontWeight: "600" }}>
                    ⚠️ You have unsaved changes
                  </span>
                </div>
              )}
              {!hasUnsavedChanges && lastSaved && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    padding: "8px 16px",
                    backgroundColor: "#dcfce7",
                    borderRadius: "8px",
                    border: "1px solid #86efac",
                  }}
                >
                  <FaCheckCircle size={14} color="#16a34a" />
                  <span style={{ fontSize: "14px", color: "#166534", fontWeight: "600" }}>
                    Saved {lastSaved.toLocaleTimeString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* User Registration Settings */}
        <SettingCard
          icon={<FaUserPlus size={20} />}
          title="User Registration"
          description="Control user registration settings"
        >
          <ToggleSwitch
            label="Enable User Registration"
            checked={settings.registrationEnabled}
            onChange={(val) => handleChange("registrationEnabled", val)}
            description="Allow new users to register on the platform"
          />
          <InputField
            label="Maximum Upload Size"
            value={settings.maxUploadSize}
            onChange={(val) => handleChange("maxUploadSize", val)}
            type="number"
            unit="MB"
            description="Maximum file size for product image uploads"
          />
        </SettingCard>

        {/* Security Settings */}
        <SettingCard
          icon={<FaShieldAlt size={20} />}
          title="Security Settings"
          description="Security and access control"
        >
          <ToggleSwitch
            label="Enable Rate Limiting"
            checked={settings.enableRateLimiting}
            onChange={(val) => handleChange("enableRateLimiting", val)}
            description="Protect against abuse and DDoS attacks"
          />
          <InputField
            label="API Rate Limit"
            value={settings.apiRateLimit}
            onChange={(val) => handleChange("apiRateLimit", val)}
            type="number"
            unit="requests per minute"
            description="Maximum API requests per IP address"
          />
          <InputField
            label="Max Users Per IP"
            value={settings.maxUsersPerIP}
            onChange={(val) => handleChange("maxUsersPerIP", val)}
            type="number"
            description="Maximum number of accounts allowed per IP address"
          />
        </SettingCard>

        {/* Database Settings */}
        <SettingCard
          icon={<FaDatabase size={20} />}
          title="Database Settings"
          description="Backup and data management"
        >
          <ToggleSwitch
            label="Automatic Backups"
            checked={settings.autoBackup}
            onChange={(val) => handleChange("autoBackup", val)}
            description="Automatically backup database at scheduled intervals"
          />
          <SelectField
            label="Backup Frequency"
            value={settings.backupFrequency}
            onChange={(val) => handleChange("backupFrequency", val)}
            options={[
              { value: "hourly", label: "Hourly" },
              { value: "daily", label: "Daily" },
              { value: "weekly", label: "Weekly" },
              { value: "monthly", label: "Monthly" },
            ]}
            description="How often to create automatic backups"
          />
        </SettingCard>

        {/* Save Button */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: "32px",
            padding: "20px",
            backgroundColor: "#f8fafc",
            borderRadius: "12px",
            border: hasUnsavedChanges ? "2px solid #fbbf24" : "1px solid #e2e8f0",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {hasUnsavedChanges ? (
              <span style={{ fontSize: "14px", color: "#92400e", fontWeight: "600" }}>
                ⚠️ You have unsaved changes
              </span>
            ) : (
              <span style={{ fontSize: "14px", color: "#64748b" }}>
                Click Save to save your changes
              </span>
            )}
            {lastSaved && (
              <span style={{ fontSize: "12px", color: "#94a3b8" }}>
                Last saved: {lastSaved.toLocaleString()}
              </span>
            )}
          </div>
          <div style={{ display: "flex", gap: "12px" }}>
            <button
              onClick={async () => {
                try {
                  const response = await apiClient.get("/api/admin/settings");
                  if (response.data.settings) {
                    setSettings(response.data.settings);
                    setHasUnsavedChanges(false);
                    setLastSaved(new Date());
                    setIsInitialLoad(false);
                    showToast("Settings refreshed", "success");
                  }
                } catch (error) {
                  showToast("Failed to refresh settings", "error");
                }
              }}
              disabled={saving}
              style={{
                padding: "12px 24px",
                borderRadius: "10px",
                border: "1px solid #d1d5db",
                background: "#fff",
                color: "#64748b",
                fontWeight: "600",
                fontSize: "16px",
                cursor: saving ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                opacity: saving ? 0.7 : 1,
              }}
            >
              <FaSync size={16} />
              Refresh
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: "12px 32px",
                borderRadius: "10px",
                border: "none",
                background: "#4f46e5",
                color: "#fff",
                fontWeight: "600",
                fontSize: "16px",
                cursor: saving ? "not-allowed" : "pointer",
                display: "flex",
                alignItems: "center",
                gap: "10px",
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? (
                <>
                  <div
                    style={{
                      width: "20px",
                      height: "20px",
                      border: "2px solid rgba(255,255,255,0.5)",
                      borderTop: "2px solid #fff",
                      borderRadius: "50%",
                    }}
                  />
                  Saving...
                </>
              ) : (
                <>
                  <FaSave size={18} />
                  Save
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;

