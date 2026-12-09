export const success = (
  res,
  message,
  data = null,
  statusCode = 200,
  meta = null,
) => res.status(statusCode).json({ success: true, message, data, meta });
