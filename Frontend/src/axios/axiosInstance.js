import axios from "axios";

//! read it from .env, the url was hardcoded here while VITE_BASE_URL sat unused
const baseURL = import.meta.env.VITE_BASE_URL || "http://localhost:5000/api";

export const api = axios.create({
  baseURL,
  withCredentials: true, //? needed, our jwt lives in an httpOnly cookie
});

//~ one place to pull the message out, instead of writing error.response?.data?.message everywhere
export const getErrorMessage = (error, fallback = "Something went wrong") =>
  error?.response?.data?.message || error?.message || fallback;
