const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function isRealDate(value) {
  if (typeof value !== "string" || !DATE_RE.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return (
    !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

const isNonEmptyString = (v) => typeof v === "string" && v.trim().length > 0;

const FIELDS = {
  description: {
    valid: isNonEmptyString,
    message: "description must be a non-empty string",
  },
  amount: {
    valid: (v) => typeof v === "number" && Number.isFinite(v) && v > 0,
    message: "amount must be a number greater than 0",
  },
  category: {
    valid: isNonEmptyString,
    message: "category must be a non-empty string",
  },
  date: {
    valid: isRealDate,
    message: "date must be a valid date in YYYY-MM-DD format",
  },
};

function validateExpense(body, { partial }) {
  const errors = [];
  const value = {};

  for (const [name, rule] of Object.entries(FIELDS)) {
    if (!Object.hasOwn(body, name)) {
      if (!partial) errors.push(`${name} is required`);
      continue;
    }
    if (rule.valid(body[name])) {
      value[name] =
        typeof body[name] === "string" ? body[name].trim() : body[name];
    } else {
      errors.push(rule.message);
    }
  }

  return { errors, value };
}

module.exports = { validateExpense };
