
import mongoose from "mongoose";

const validateParams = (paramNames) => {
  return (req, res, next) => {
    for (const paramName of paramNames) {
      const id = req.params[paramName];

      if (!mongoose.isValidObjectId(id)) {
        return res.status(400).json({
          success: false,
          message: `Invalid ${paramName}`,
        });
      }
    }

    next();
  };
};

export default validateParams;
