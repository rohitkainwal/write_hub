import React from "react";
import { createBrowserRouter } from "react-router-dom";
import HomePage from "../pages/HomePage";
import LoginPage from "../pages/LoginPage";
import SignupPage from "../pages/SignupPage";
import EmailVerify from "../pages/EmailVerify";
import ForgotPassword from "../pages/ForgotPassword";
import ResetPassword from "../pages/ResetPassword";
import SinglePost from "../pages/SinglePost";
import CreatePost from "../pages/CreatePost";
import AboutBlog from "../pages/AboutBlog";
import ContactUs from "../pages/ContactUs";
import EditPost from "../pages/EditPost";
import Profile from "../pages/Profile";
import NotFound from "../pages/NotFound";
import PrivateRoute from "../PrivateRoute/PrivateRoute";

export const myRoute = createBrowserRouter([
  //! ---------- public ----------
  {
    path: "/",
    element: <HomePage />,
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/signup",
    element: <SignupPage />,
  },
  {
    //~ without a token it just shows "check your inbox" + the resend box
    path: "/email-verify",
    element: <EmailVerify />,
  },
  {
    path: "/email-verify/:token",
    element: <EmailVerify />,
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "/reset-password/:token",
    element: <ResetPassword />,
  },
  {
    path: "/SinglePost/:id",
    element: <SinglePost />,
  },
  {
    path: "/about",
    element: <AboutBlog />,
  },
  {
    path: "/contact",
    element: <ContactUs />,
  },

  //! ---------- login required ----------
  {
    path: "/CreatePost",
    element: (
      <PrivateRoute message="Please login to write a post">
        <CreatePost />
      </PrivateRoute>
    ),
  },
  {
    path: "/edit/:id",
    element: (
      <PrivateRoute message="Please login to edit post">
        <EditPost />
      </PrivateRoute>
    ),
  },
  {
    path: "/profile",
    element: (
      <PrivateRoute message="Please login to see your profile">
        <Profile />
      </PrivateRoute>
    ),
  },

  //~ catch everything else instead of showing a blank page
  {
    path: "*",
    element: <NotFound />,
  },
]);
