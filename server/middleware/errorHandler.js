export const errorHandler = (err, req, res, next) => {
  console.error("ERROR:", {
    message: err.message,
    method: req.method,
    url: req.originalUrl,
    stack: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });

  let statusCode = err.status || err.statusCode || 500;
  let message = err.message || "Internal Server Error";

  // PostgreSQL duplicate key
  if (err.code === "23505") {
    statusCode = 409;
    message = "This record already exists.";
  }

  // PostgreSQL foreign key violation
  if (err.code === "23503") {
    statusCode = 400;
    message = "Related record not found or cannot be deleted.";
  }

  // PostgreSQL invalid data
  if (err.code === "22P02") {
    statusCode = 400;
    message = "Invalid data format.";
  }

  // JWT errors
  if (err.name === "JsonWebTokenError") {
    statusCode = 401;
    message = "Invalid authentication token.";
  }

  if (err.name === "TokenExpiredError") {
    statusCode = 401;
    message = "Authentication token has expired.";
  }

  // Hide internal details in production
  if (statusCode >= 500 && process.env.NODE_ENV === "production") {
    message = "Something went wrong. Please try again later.";
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(process.env.NODE_ENV === "development" && {
      stack: err.stack,
    }),
  });
};
