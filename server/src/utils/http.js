function toInt(value, fallback) {
  const n = Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.trunc(n);
}

function getPagination(query, options = {}) {
  const page = Math.max(1, toInt(query.page, 1));
  const pageSize = Math.min(options.maxPageSize ?? 50, Math.max(1, toInt(query.pageSize, 20)));
  const offset = (page - 1) * pageSize;
  return { page, pageSize, offset };
}

module.exports = { toInt, getPagination };
