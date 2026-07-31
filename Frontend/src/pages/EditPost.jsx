import React, { useContext, useState, useEffect } from "react";
import { FaPenNib, FaImage, FaAlignLeft } from "react-icons/fa";
import Navbar from "../components/Navbar";
import { useParams, useNavigate } from "react-router-dom";
import { PostContext } from "../context/PostContext";
import { AuthContext } from "../context/AuthContext";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../axios/axiosInstance";

const EditPost = () => {
  const { id } = useParams();
  const { updatePost } = useContext(PostContext);
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({ title: "", content: "" });
  const [newImage, setNewImage] = useState(null);
  const [preview, setPreview] = useState(""); //? current image, or the newly picked one
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notFound, setNotFound] = useState(false);

  //~ load the single post from the api instead of digging through the posts list,
  //~ this way opening /edit/:id directly in a new tab also works
  useEffect(() => {
    const loadPost = async () => {
      try {
        const res = await api.get(`/post/get-post/${id}`);
        const post = res.data.data;

        //~ mongoose maps _id to id for users, so accept whichever one comes back
        const authorId = post.author?._id || post.author?.id;

        //! the server blocks this too, but bouncing early is nicer than a 403 on submit
        if (user && authorId !== user.id) {
          toast.error("You can only edit your own post");
          navigate(`/SinglePost/${id}`, { replace: true });
          return;
        }

        setFormData({ title: post.title, content: post.content });
        setPreview(post.image?.url || "");
      } catch {
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    loadPost();
  }, [id, user, navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      e.target.value = "";
      return;
    }

    setNewImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Title and content are required");
      return;
    }

    const data = new FormData();
    data.append("title", formData.title);
    data.append("content", formData.content);

    // append image only if a new one was picked
    if (newImage) {
      data.append("image", newImage);
    }

    setSaving(true);
    try {
      const res = await api.patch(`/post/edit/${id}`, data);
      updatePost(res.data.data);
      toast.success("Post updated successfully!");
      navigate(`/SinglePost/${id}`);
    } catch (error) {
      toast.error(getErrorMessage(error, "Post update failed"));
    } finally {
      setSaving(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        <Navbar />
        <p className="text-center mt-20 text-gray-600">Loading...</p>
      </div>
    );
  }

  // Post not found
  if (notFound) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
        <Navbar />
        <p className="text-center mt-20 text-red-600 text-xl">Post not found</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />

      <h1 className="text-center text-3xl md:text-4xl mt-10 font-extrabold text-green-700">
        Edit Your Article
      </h1>
      <p className="text-center text-gray-600 mt-2">
        Make changes and keep your content fresh
      </p>

      <div className="max-w-3xl mx-auto px-6 py-10 mt-10 mb-16 bg-white border border-green-200 rounded-3xl shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <label
              htmlFor="title"
              className="text-gray-700 font-semibold text-sm flex items-center gap-2 mb-2"
            >
              <FaPenNib className="text-green-600" />
              Post Title
            </label>
            <input
              className="w-full px-5 py-3 rounded-xl border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              id="title"
              placeholder="Enter post title"
              maxLength={120}
              required
            />
          </div>

          <div>
            <label
              htmlFor="content"
              className="text-gray-700 font-semibold text-sm flex items-center gap-2 mb-2"
            >
              <FaAlignLeft className="text-green-600" />
              Post Content
            </label>
            <textarea
              className="w-full px-5 py-4 rounded-xl border-2 border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all duration-200 bg-gray-50 resize-none"
              name="content"
              value={formData.content}
              onChange={handleChange}
              id="content"
              rows={8}
              placeholder="Write your post content here..."
              required
            />
          </div>

          {/* Image Upload */}
          <div>
            <label
              htmlFor="image"
              className="text-gray-700 font-semibold text-sm flex items-center gap-2 mb-2"
            >
              <FaImage className="text-green-600" />
              Post Image
            </label>

            <input
              type="file"
              name="image"
              id="image"
              accept="image/*"
              onChange={handleImageChange}
              className="w-full px-5 py-3 rounded-xl border-2 border-gray-200
                         bg-gray-50 text-gray-600
                         focus:outline-none focus:ring-2 focus:ring-green-500
                         focus:border-transparent transition-all duration-200
                         file:mr-4 file:py-2 file:px-4
                         file:rounded-lg file:border-0
                         file:text-sm file:font-semibold
                         file:bg-green-100 file:text-green-700
                         hover:file:bg-green-200 cursor-pointer"
            />
            <p className="text-xs text-gray-500 mt-2">
              Leave this empty to keep the current image.
            </p>

            {preview && (
              <img
                src={preview}
                alt="Post cover"
                className="mt-4 w-full h-64 object-cover rounded-xl border-2 border-green-200"
              />
            )}
          </div>

          <div className="flex justify-center gap-4 pt-4">
            <button
              type="button"
              onClick={() => navigate(`/SinglePost/${id}`)}
              className="px-10 py-3 rounded-full border-2 border-gray-300 text-gray-600 font-semibold hover:bg-gray-100 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-14 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {saving ? "Updating..." : "Update Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditPost;
