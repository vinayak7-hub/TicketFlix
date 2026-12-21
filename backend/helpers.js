/**
 * Custom HTTP error used for validation and domain errors.
 */
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Wraps an async Express route handler and forwards rejected promises
 * to centralized Express error middleware.
 */
function asyncHandler(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

/**
 * Parses and validates a strictly positive integer (> 0).
 */
function parsePositiveInt(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    throw new HttpError(400, `${fieldName} is required and must be a positive integer.`);
  }
  const num = Number(value);
  if (!Number.isInteger(num) || num <= 0) {
    throw new HttpError(400, `${fieldName} must be a positive integer.`);
  }
  return num;
}

/**
 * Parses and validates a strictly positive decimal number (> 0).
 */
function parsePositiveDecimal(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    throw new HttpError(400, `${fieldName} is required and must be greater than 0.`);
  }
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) {
    throw new HttpError(400, `${fieldName} must be a positive number greater than 0.`);
  }
  return Math.round(num * 100) / 100;
}

/**
 * Validates a required non-empty string within a maximum character length.
 */
function requireNonEmptyString(value, fieldName, maxLength) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(400, `${fieldName} is required and cannot be empty.`);
  }
  const trimmed = value.trim();
  if (maxLength && trimmed.length > maxLength) {
    throw new HttpError(400, `${fieldName} cannot exceed ${maxLength} characters.`);
  }
  return trimmed;
}

/**
 * Validates an optional string, normalizing empty strings to null.
 */
function optionalString(value, fieldName, maxLength) {
  if (value === undefined || value === null) {
    return null;
  }
  if (typeof value !== 'string') {
    throw new HttpError(400, `${fieldName} must be a string.`);
  }
  const trimmed = value.trim();
  if (trimmed.length === 0) {
    return null;
  }
  if (maxLength && trimmed.length > maxLength) {
    throw new HttpError(400, `${fieldName} cannot exceed ${maxLength} characters.`);
  }
  return trimmed;
}

/**
 * Validates an optional YYYY-MM-DD date string.
 */
function parseOptionalDate(value, fieldName) {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    throw new HttpError(400, `${fieldName} must be in YYYY-MM-DD format.`);
  }
  const dateStr = value.trim();
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== dateStr) {
    throw new HttpError(400, `${fieldName} is not a valid calendar date.`);
  }
  return dateStr;
}

const IST_OFFSET_MS = (5 * 60 + 30) * 60 * 1000;

/**
 * Formats a UTC timestamp instant as 'YYYY-MM-DD HH:MM:SS' in Indian Standard Time (UTC+05:30).
 */
function formatInstantInIST(date) {
  const ist = new Date(date.getTime() + IST_OFFSET_MS);
  const pad = (n) => String(n).padStart(2, '0');
  return (
    `${ist.getUTCFullYear()}-${pad(ist.getUTCMonth() + 1)}-${pad(ist.getUTCDate())} ` +
    `${pad(ist.getUTCHours())}:${pad(ist.getUTCMinutes())}:${pad(ist.getUTCSeconds())}`
  );
}

/**
 * Validates a required datetime string and formats it as 'YYYY-MM-DD HH:MM:SS' for MySQL/TiDB.
 * Naive datetimes (no timezone suffix) are preserved as literal Indian local wall-clock times,
 * while timezone-aware ISO strings (e.g., ending in Z or +05:30) are converted to IST (UTC+05:30)
 * so behavior is identical in local IST development and Vercel's UTC runtime.
 */
function parseRequiredDatetime(value, fieldName) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new HttpError(400, `${fieldName} is required.`);
  }
  const raw = value.trim();
  const pad = (n) => String(n).padStart(2, '0');

  // Case 1: Naive datetime string (no timezone offset or Z)
  const naiveMatch = raw.match(
    /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?$/
  );
  if (naiveMatch) {
    const year = Number(naiveMatch[1]);
    const month = Number(naiveMatch[2]);
    const day = Number(naiveMatch[3]);
    const hour = Number(naiveMatch[4]);
    const minute = Number(naiveMatch[5]);
    const second = naiveMatch[6] !== undefined ? Number(naiveMatch[6]) : 0;

    const check = new Date(Date.UTC(year, month - 1, day, hour, minute, second));
    if (
      Number.isNaN(check.getTime()) ||
      check.getUTCFullYear() !== year ||
      check.getUTCMonth() !== month - 1 ||
      check.getUTCDate() !== day ||
      check.getUTCHours() !== hour ||
      check.getUTCMinutes() !== minute ||
      check.getUTCSeconds() !== second
    ) {
      throw new HttpError(400, `${fieldName} is not a valid calendar date or time.`);
    }

    return (
      `${year}-${pad(month)}-${pad(day)} ` +
      `${pad(hour)}:${pad(minute)}:${pad(second)}`
    );
  }

  // Case 2: Timezone-aware ISO datetime string (e.g. 'Z', '+05:30', '-0400')
  const tzAwareMatch = raw.match(
    /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})$/i
  );
  if (tzAwareMatch) {
    const normalizedInput = raw.includes(' ') ? raw.replace(' ', 'T') : raw;
    const parsed = new Date(normalizedInput);
    if (Number.isNaN(parsed.getTime())) {
      throw new HttpError(400, `${fieldName} must be a valid datetime (e.g., 2026-12-20 18:30:00).`);
    }
    return formatInstantInIST(parsed);
  }

  throw new HttpError(400, `${fieldName} must be a valid datetime (e.g., 2026-12-20 18:30:00).`);
}

/**
 * Validates a customer email address.
 */
function requireValidEmail(value, fieldName = 'email') {
  const email = requireNonEmptyString(value, fieldName, 150).toLowerCase();
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    throw new HttpError(400, `${fieldName} must be a valid email address.`);
  }
  return email;
}

/**
 * Validates a non-empty seat number (up to 5 characters, normalized uppercase).
 */
function requireValidSeatNumber(value, fieldName = 'seat_number') {
  return requireNonEmptyString(value, fieldName, 5).toUpperCase();
}

module.exports = {
  HttpError,
  asyncHandler,
  parsePositiveInt,
  parsePositiveDecimal,
  requireNonEmptyString,
  optionalString,
  parseOptionalDate,
  parseRequiredDatetime,
  requireValidEmail,
  requireValidSeatNumber
};
