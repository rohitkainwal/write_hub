import postModel from "../models/post.model.js";
import asyncHandler from "express-async-handler";
import CustomError from "../utils/CustomError.util.js";
import ApiResponse from "../utils/ApiResponse.util.js";
import { deleteImage, uploadImage } from "../utils/cloudinary.util.js";
import { getURL } from "../utils/getURL.js";

// create post
export const createPost = asyncHandler(async (req, res, next) => {
  const { title, content } = req.body;

  if (!title || !content) {
    return next(new CustomError(400, "title and content required"));
  }

  //! check the file BEFORE touching req.file.buffer, else it crashes with a TypeError
  if (!req.file) {
    return next(new CustomError(400, "Image is required"));
  }

  // buffer to base64 url, then upload on cloudinary
  const imageURL = getURL(req.file.buffer, req.file.mimetype);
  const uploaded = await uploadImage(imageURL);

  const newPost = new postModel({
    title,
    content,
    image: {
      url: uploaded.secure_url,
      public_id: uploaded.public_id,
    },
    author: req.user._id,
  });

  await newPost.save();
  //~ populate so the card can show the author name without a refetch
  await newPost.populate("author", "username email");

  new ApiResponse(201, "post created successfully", newPost).send(res);
});

// get all post
export const getPosts = asyncHandler(async (req, res, next) => {
  const posts = await postModel
    .find()
    .populate("author", "username email")
    .sort({ createdAt: -1 }); //? newest post on top

  //! an empty feed is not an error, just send back an empty array
  new ApiResponse(200, "all blogs fetched", posts).send(res);
});

// get one post
export const getPost = asyncHandler(async (req, res, next) => {
  const postId = req.params.id;
  const post = await postModel
    .findById(postId)
    .populate("author", "username email");

  if (!post) {
    return next(new CustomError(404, "no post found"));
  }

  new ApiResponse(200, "post fetched", post).send(res);
});

//  edit blog
export const editPost = asyncHandler(async (req, res, next) => {
  const { title, content } = req.body;
  const postId = req.params.id;

  // 1️⃣ Find the post
  const existingPost = await postModel.findById(postId);
  if (!existingPost) return next(new CustomError(404, "Post not found"));

  // 2️⃣ Only the author can edit it
  if (existingPost.author.toString() !== req.user._id.toString()) {
    return next(new CustomError(403, "You can only edit your own post"));
  }

  // 3️⃣ Update text fields if provided
  if (title) existingPost.title = title;
  if (content) existingPost.content = content;

  // 4️⃣ Handle image update if new file uploaded
  if (req.file) {
    const imageURL = getURL(req.file.buffer, req.file.mimetype);

    //~ upload first, delete after. if the upload fails the post keeps its old image
    const uploadedResp = await uploadImage(imageURL);
    const oldPublicId = existingPost.image?.public_id;

    existingPost.image = {
      url: uploadedResp.secure_url,
      public_id: uploadedResp.public_id,
    };

    if (oldPublicId) {
      await deleteImage(oldPublicId);
    }
  }

  // 5️⃣ Save the updated post
  await existingPost.save();
  await existingPost.populate("author", "username email");

  new ApiResponse(200, "post updated successfully", existingPost).send(res);
});

// delete post
export const deletePost = asyncHandler(async (req, res, next) => {
  const post = await postModel.findById(req.params.id);

  if (!post) {
    return next(new CustomError(404, "no post found"));
  }

  //! without this check any logged in user could delete the whole feed
  if (post.author.toString() !== req.user._id.toString()) {
    return next(new CustomError(403, "You can only delete your own post"));
  }

  // remove the image too, otherwise cloudinary keeps filling up with orphan files
  if (post.image?.public_id) {
    await deleteImage(post.image.public_id);
  }

  await post.deleteOne();

  new ApiResponse(200, "post delete successfully", post).send(res);
});
