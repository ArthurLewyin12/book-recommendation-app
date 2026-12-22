// Open Library is a free API, no key needed: https://openlibrary.org/developers/api
const { httpError } = require('./middleware/auth');

const FIELDS = 'key,title,author_name,cover_i,first_publish_year';
const PARAMS = { title: 'title', author: 'author', genre: 'subject' };
const CACHE_TIME = 10 * 60 * 1000;
const cache = new Map();

// keeps the answers for 10 minutes, so we don't ask the same thing twice
async function get(path) {
  const saved = cache.get(path);
  if (saved && saved.expires > Date.now()) return saved.data;

  let res;
  try {
    res = await fetch(`https://openlibrary.org${path}`, { signal: AbortSignal.timeout(8000) });
  } catch {
    throw httpError(502, 'The book search is not available, try again later');
  }
  if (!res.ok) throw httpError(502, 'The book search is not available, try again later');

  const data = await res.json();
  if (cache.size >= 200) cache.delete(cache.keys().next().value);
  cache.set(path, { data, expires: Date.now() + CACHE_TIME });
  return data;
}

async function search(by, q) {
  const params = new URLSearchParams({ [PARAMS[by]]: q, fields: FIELDS, limit: 20 });
  const { docs = [] } = await get(`/search.json?${params}`);
  return docs
    .filter((d) => d.title && d.author_name?.length)
    .map((d) => ({
      work: d.key.replace('/works/', ''),
      title: d.title,
      author: d.author_name[0],
      coverId: d.cover_i ?? null,
      year: d.first_publish_year ?? null,
    }));
}

async function getDescription(work) {
  const { description } = await get(`/works/${work}.json`);
  return String(description?.value ?? description ?? '').slice(0, 2000);
}

module.exports = { search, getDescription, SEARCH_BY: Object.keys(PARAMS) };
