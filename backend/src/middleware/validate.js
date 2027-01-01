export function validate(schema, property = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[property]);
    if (!result.success) {
      return res.status(400).json({
        error: {
          message: 'Invalid request data',
          issues: result.error.issues.map(({ path, message }) => ({ path, message })),
        },
      });
    }

    req[property] = result.data;
    return next();
  };
}
