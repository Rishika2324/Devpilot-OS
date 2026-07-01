import { ApiError } from '../utils/ApiError.js';

/**
 * Validates req[part] against a Zod schema.
 * On success, replaces the request part with the parsed (typed/coerced) value.
 * Usage: router.post('/', validate(loginSchema), controller.login)
 */
export const validate =
  (schema, part = 'body') =>
  (req, _res, next) => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const details = result.error.issues.map((i) => ({
        field: i.path.join('.'),
        message: i.message,
      }));
      return next(ApiError.badRequest('Validation failed', details));
    }
    req[part] = result.data;
    return next();
  };
