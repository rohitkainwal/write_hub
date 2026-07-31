import React, { useEffect, useState } from "react";
import { FaEnvelopeOpenText, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { api, getErrorMessage } from "../axios/axiosInstance";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";

const EmailVerify = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  //~ signup sends the email over in the router state so we can prefill the resend box
  const [email, setEmail] = useState(location.state?.email || "");
  const [isResending, setIsResending] = useState(false);

  //? "idle" = no token in the url, we just tell them to check their inbox
  const [status, setStatus] = useState(token ? "verifying" : "idle");

  useEffect(() => {
    if (!token) return;

    const verify = async () => {
      try {
        await api.get(`/user/verify-email/${token}`);
        setStatus("success");
        toast.success("Email verified successfully");
        //~ small delay so they actually get to read the success message
        setTimeout(() => navigate("/login"), 2000);
      } catch (error) {
        setStatus("error");
        toast.error(getErrorMessage(error, "Email could not be verified"));
      }
    };

    verify();
  }, [token, navigate]);

  const resendEmailVerify = async () => {
    if (!email.trim()) {
      toast.error("Please enter your email first");
      return;
    }

    setIsResending(true);
    try {
      await api.post("/user/resend-email-link", { email });
      toast.success("Verification email sent successfully!");
    } catch (error) {
      toast.error(getErrorMessage(error, "Failed to send email"));
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 px-4">
      <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl p-8 text-center border border-green-100">
        {status === "verifying" && (
          <>
            <div className="w-16 h-16 mx-auto mb-4 rounded-full border-4 border-green-200 border-t-green-600 animate-spin" />
            <h1 className="text-2xl font-bold text-gray-900">
              Verifying your email...
            </h1>
            <p className="text-gray-600 mt-2">This only takes a second.</p>
          </>
        )}

        {status === "success" && (
          <>
            <FaCheckCircle className="w-16 h-16 mx-auto text-green-600 mb-4" />
            <h1 className="text-2xl font-bold text-gray-900">Email verified</h1>
            <p className="text-gray-600 mt-2 mb-6">
              Your account is active. Taking you to the login page...
            </p>
            <Link
              to="/login"
              className="inline-block px-6 py-3 rounded-xl bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold shadow-lg hover:opacity-90 transition"
            >
              Go to Login
            </Link>
          </>
        )}

        {(status === "idle" || status === "error") && (
          <>
            {status === "error" ? (
              <FaTimesCircle className="w-16 h-16 mx-auto text-red-500 mb-4" />
            ) : (
              <FaEnvelopeOpenText className="w-16 h-16 mx-auto text-green-600 mb-4" />
            )}

            <h1 className="text-2xl font-bold text-gray-900 mb-3">
              {status === "error" ? "Link expired" : "Check your inbox"}
            </h1>

            <p className="text-gray-600 mb-6">
              {status === "error"
                ? "That verification link is invalid or has expired. Enter your email below and we will send a fresh one."
                : "We sent an activation link to your email. Click it to activate your account."}
            </p>

            <a
              href="https://mail.google.com"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 mb-6"
            >
              <img
                src="https://upload.wikimedia.org/wikipedia/commons/4/4e/Gmail_Icon.png"
                alt="gmail icon"
                className="w-6 h-6"
              />
              <span>Open Gmail</span>
            </a>

            <div className="text-sm text-gray-600">
              <p className="mb-2">Didn't receive an email? Check your spam folder!</p>

              <input
                type="email"
                name="email"
                id="email"
                onChange={(e) => setEmail(e.target.value)}
                value={email}
                placeholder="Enter your email"
                className="w-full mt-2 px-4 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50 hover:bg-white"
              />

              <button
                className="text-green-700 font-semibold hover:underline mt-3 disabled:opacity-50"
                onClick={resendEmailVerify}
                disabled={isResending}
              >
                {isResending ? "Sending..." : "Resend and try again"}
              </button>
            </div>

            <Link
              to="/login"
              className="block mt-6 text-sm text-gray-500 hover:text-gray-800"
            >
              Back to login
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default EmailVerify;
