const errorHandler = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    status: statusCode,
    error: {
      message: err.message || 'Internal Clinical Processing Exception',
      ...(isProduction ? {} : { stack: err.stack }),
      correlationId: req.headers['x-request-id'] || null,
    },
  });
};

export default errorHandler;