/* eslint-disable react-refresh/only-export-components */
//~ same as AuthContext, provider and context stay in one file
import { createContext, useCallback, useEffect, useState } from "react";
import toast from "react-hot-toast";
import { api, getErrorMessage } from "../axios/axiosInstance";

export const PostContext = createContext();

export const PostProvider = ({ children }) => {
  const [posts, setPosts] = useState([]);
  const [loadingPosts, setLoadingPosts] = useState(true);

  //~ useCallback so pages can safely put fetchPosts in a useEffect dependency array
  const fetchPosts = useCallback(async () => {
    setLoadingPosts(true);
    try {
      const res = await api.get("/post/get-posts");
      setPosts(res.data.data || []);
    } catch (error) {
      //! second argument of toast.error is options, not the error. it was silently ignored
      toast.error(getErrorMessage(error, "Could not load posts"));
      setPosts([]);
    } finally {
      setLoadingPosts(false);
    }
  }, []);

  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  //~ small helpers so pages don't have to rebuild the list by hand every time
  const addPost = (post) => setPosts((prev) => [post, ...prev]);

  const updatePost = (updated) =>
    setPosts((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));

  const removePost = (id) =>
    setPosts((prev) => prev.filter((p) => p._id !== id));

  return (
    <PostContext.Provider
      value={{
        posts,
        setPosts,
        fetchPosts,
        loadingPosts,
        addPost,
        updatePost,
        removePost,
      }}
    >
      {children}
    </PostContext.Provider>
  );
};
