import React, { useState } from "react";
import { IoArrowBack } from "react-icons/io5";
import { Link, useParams } from "react-router-dom";
import { FaShieldAlt, FaCheckCircle, FaLock, FaKey } from "react-icons/fa";
import { api, getErrorMessage } from "../axios/axiosInstance";
import toast from "react-hot-toast";

const ResetPassword = () => {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);

  const { token } = useParams();

  const validatePassword = () => {
   if (!newPassword || !confirmPassword) {
      toast.error("Both password fields are required");
      return false;
    }
    
    if (newPassword.length < 8) {
      toast.error("Password must be at least 8 characters");
      return false;
    }
    
    if (!/(?=.*[a-z])/.test(newPassword)) {
      toast.error("Password must contain at least one lowercase letter");
      return false;
    }
    
    if (!/(?=.*[A-Z])/.test(newPassword)) {
      toast.error("Password must contain at least one uppercase letter");
      return false;
    }
    
    if (!/(?=.*\d)/.test(newPassword)) {
      toast.error("Password must contain at least one number");
      return false;
    }
    
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return false;
    }
    
    return true;
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validatePassword()) {
      return;
    }

    setSaving(true);
    try {
      await api.post(`/user/reset-password/${token}`, {
        password: newPassword,
      });
      toast.success("Password reset successfully");

      setSubmitted(true);
    } catch (error) {
      //! second arg of toast.error is options, the "password reset failed" text never showed
      toast.error(getErrorMessage(error, "Password reset failed"));
    } finally {
      setSaving(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
              <FaCheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Password Reset Successfully
            </h2>
            <p className="text-gray-600 mb-6">
              Your password has been reset successfully. You can now log in with
              your new password.
            </p>
            <button className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors">
              <Link to="/login">Back to Login</Link>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-md">
        <Link
          to="/login"
          className="flex items-center text-gray-600 hover:text-gray-900 mb-6 transition-colors"
        >
          <IoArrowBack className="w-4 h-4 mr-2" />
          Back to Login
        </Link>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <FaKey className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Set a new password
          </h1>
          {/*~ old copy said "we'll send you reset instructions", that belongs on the forgot page */}
          <p className="text-gray-600">
            Pick something strong. Min 8 characters with an uppercase, a
            lowercase and a number.
          </p>
        </div>
        <form onSubmit={handleSubmit}>
          <div>
            <div className="mb-6">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                New Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  id="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter New Password"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>
            <div className="mb-6">
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Confirm Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="w-5 h-5 text-gray-400" />
                </div>
                <input
                  type="password"
                  id="ConfirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Enter new password again"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent outline-none transition-all"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors mb-4 flex items-center justify-center disabled:opacity-60 disabled:cursor-not-allowed"
            >
              <FaKey className="w-5 h-5 mr-2" />
              {saving ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>

        <div className="text-center text-sm text-gray-600">
          Remember your password?{" "}
          <Link
            to="/login"
            className="text-green-600 hover:text-green-700 font-semibold"
          >
            Sign in
          </Link>
        </div>

        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-center text-xs text-gray-500">
            <FaShieldAlt className="w-4 h-4 mr-1" />
            Your information is secure and protected
          </div>
        </div>
      </div>
    </div>
  );
};


export default ResetPassword;
