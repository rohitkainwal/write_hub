import v2 from "../config/cloudinary.config.js";
import CustomError from "./CustomError.util.js";

export const uploadImage = async (imageURL) => {
  try {
    //~ printing the base64 url here used to flood the terminal, dropped it
    const resp = await v2.uploader.upload(imageURL, { folder: "blogs" });
    return resp;
  } catch (error) {
    throw new CustomError(500, `Image upload failed: ${error.message}`);
  }
};

export const deleteImage = async (publicId) => {
  try {
    const resp = await v2.uploader.destroy(publicId);
    return resp;
  } catch (error) {
    //! a leftover image on cloudinary should not fail the whole delete/edit request,
    //! so just log it and move on
    console.error("cloudinary delete failed for", publicId, error.message);
    return { result: "not_found" };
  }
};
