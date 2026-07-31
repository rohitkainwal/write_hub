import multer from "multer";
import CustomError from "../utils/CustomError.util.js";

const myStorage = multer.memoryStorage();

//~ we keep the file in memory and push it to cloudinary, so cap the size
const upload = multer({
  storage: myStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5mb is enough for a blog cover
  fileFilter: (req, file, cb) => {
    //! only images, otherwise someone can upload a pdf or an exe as a "cover"
    if (!file.mimetype.startsWith("image/")) {
      return cb(new CustomError(400, "Only image files are allowed"));
    }
    cb(null, true);
  },
});

export default upload;
