//! global error middleware
export const errorMiddleware = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || "something went wrong";

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = `${Object.values(err.errors).map((ele) => ele.message)}`;
  }

  if (err.code === 11000) {
    statusCode = 409;
    message = `${Object.keys(err.keyValue)[0]} already used`;
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid MongoDB ID";
  }

  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid Session, Please login again";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Session expired, Please login again";
  }

  if (err.name === "MulterError") {
    statusCode = 400;
    message = err.message;
  }

  //~ log the full thing in our terminal, that is where we actually debug
  console.error(`[${req.method}] ${req.originalUrl} -->`, err);

  const responseBody = { success: false, message };

  //! stack only while developing. in production it leaks our file paths and internals
  if (process.env.NODE_ENV !== "production") {
    responseBody.stack = err.stack;
  }

  res.status(statusCode).json(responseBody);
};

//! use this error middleware in the last
