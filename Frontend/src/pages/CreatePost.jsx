import React, { useContext, useEffect, useState } from "react";
import Navbar from "./../components/Navbar";
import { FaPenNib, FaImage, FaAlignLeft } from "react-icons/fa";
import { api, getErrorMessage } from "../axios/axiosInstance";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { PostContext } from "../context/PostContext";

const CreatePost = () => {
  const { addPost } = useContext(PostContext);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    image: null,
  });
  const [preview, setPreview] = useState("");
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    //~ 5mb is the limit multer accepts, so stop it here instead of wasting an upload
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5MB");
      e.target.value = "";
      return;
    }

    setFormData({ ...formData, image: file });
    setPreview(URL.createObjectURL(file));
  };

  //~ release the preview url when we leave the page
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error("Title and content are required");
      return;
    }
    if (!formData.image) {
      toast.error("Please pick a cover image");
      return;
    }

    //! this whole thing was broken before. we set the multipart header but sent a
    //! plain object, so axios turned it into JSON and multer never saw the file
    const data = new FormData();
    data.append("title", formData.title);
    data.append("content", formData.content);
    data.append("image", formData.image);

    setSaving(true);
    try {
      const res = await api.post("/post/create-post", data);
      addPost(res.data.data);
      toast.success("Post created successfully");
      navigate("/");
    } catch (error) {
      toast.error(getErrorMessage(error, "Could not create the post"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50">
      <Navbar />

      {/* Page Title */}
      <h1 className="text-center text-3xl md:text-4xl mt-10 font-extrabold text-green-700">
        Create New Post
      </h1>
      <p className="text-center text-gray-600 mt-2">
        Share your thoughts with the community
      </p>

      {/* Form Card */}
      <div className="max-w-3xl mx-auto px-6 py-10 mt-10 mb-16 bg-white border border-green-200 rounded-3xl shadow-2xl">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Title */}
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
              id="title"
              onChange={handleChange}
              value={formData.title}
              placeholder="Enter post title"
              maxLength={120}
            />
            <p className="text-xs text-gray-400 mt-1 text-right">
              {formData.title.length}/120
            </p>
          </div>

          {/* Content */}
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
              id="content"
              onChange={handleChange}
              value={formData.content}
              rows={8}
              placeholder="Write your post content here..."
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

            {preview && (
              <img
                src={preview}
                alt="Selected cover preview"
                className="mt-4 w-full h-64 object-cover rounded-xl border-2 border-green-200"
              />
            )}
          </div>

          {/* Submit Button */}
          <div className="flex justify-center pt-4">
            <button
              type="submit"
              disabled={saving}
              className="px-14 py-3 bg-gradient-to-r from-green-600 to-emerald-600 text-white font-bold text-lg rounded-full shadow-lg hover:shadow-2xl hover:scale-105 transition-all duration-300 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:scale-100"
            >
              {saving ? "Publishing..." : "Publish Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePost;
