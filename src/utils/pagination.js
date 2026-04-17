const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 100;

const parsePagination = (query = {}) => {
  const page = Number(query.page) > 0 ? Number(query.page) : DEFAULT_PAGE;
  const requestedLimit = Number(query.limit) > 0 ? Number(query.limit) : DEFAULT_LIMIT;
  const limit = Math.min(requestedLimit, MAX_LIMIT);
  const skip = (page - 1) * limit;

  return {
    page,
    limit,
    skip,
  };
};

const buildPaginationMeta = ({ page, limit, total }) => ({
  page,
  limit,
  total,
  totalPages: Math.ceil(total / limit) || 1,
  hasNextPage: page * limit < total,
  hasPreviousPage: page > 1,
});

module.exports = {
  parsePagination,
  buildPaginationMeta,
};
