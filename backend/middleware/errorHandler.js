// Global error handling middleware

const errorHandler = (err, req, res, next) => {
    console.error('Error:', err);
  
    // Default error
    let statusCode = err.statusCode || 500;
    let message = err.message || 'Internal Server Error';
  
    // Mongoose/MongoDB errors (if you switch to MongoDB later)
    if (err.name === 'CastError') {
      statusCode = 400;
      message = 'Invalid ID format';
    }
  
    if (err.name === 'ValidationError') {
      statusCode = 400;
      message = Object.values(err.errors).map(e => e.message).join(', ');
    }
  
    // MySQL errors
    if (err.code === 'ER_DUP_ENTRY') {
      statusCode = 400;
      message = 'Duplicate entry. Resource already exists';
    }
  
    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
      statusCode = 400;
      message = 'Referenced resource does not exist';
    }
  
    // JWT errors
    if (err.name === 'JsonWebTokenError') {
      statusCode = 401;
      message = 'Invalid token';
    }
  
    if (err.name === 'TokenExpiredError') {
      statusCode = 401;
      message = 'Token expired';
    }
  
    res.status(statusCode).json({
      success: false,
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  };
  
  module.exports = errorHandler;