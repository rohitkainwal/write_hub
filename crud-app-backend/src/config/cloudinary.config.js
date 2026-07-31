import { v2 } from "cloudinary";

//~ no dotenv here anymore, server.js loads it before anything else gets imported
v2.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default v2;
