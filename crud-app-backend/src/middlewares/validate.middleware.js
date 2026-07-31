import CustomError from "../utils/CustomError.util.js";

export const validate = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true, //? drop any extra field the client tries to sneak in
    });

    if (error) {
      //! needs the return, otherwise next() runs twice --> "headers already sent"
      return next(
        new CustomError(
          400, //? status code
          `${error.details.map((ele) => ele.message)}` //? error message
        )
      );
    }

    req.body = value;
    next();
  };
};
