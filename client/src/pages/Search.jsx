import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from '../api';
import Cover from '../components/Cover';

export default function Search() {
  // the search stays in the URL, so the back button and shared links work
  const [params, setParams] = useSearchParams();
  const q = params.get('q') ?? '';
  const by = params.get('by') ?? 'title';
  const [form, setForm] = useState({ q, by });
  const [books, setBooks] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!q) return;
    let current = true;
    setLoading(true);
    setError('');
    api
      .searchBooks(by, q)
      .then((list) => current && setBooks(list))
      .catch((err) => {
        if (!current) return;
        setBooks(null);
        setError(err.message);
      })
      .finally(() => current && setLoading(false));
    return () => {
      current = false;
    };
  }, [q, by]);

  const handleSubmit = (e) => {
    e.preventDefault();
    setParams({ by: form.by, q: form.q.trim() });
  };

  return (
    <div className="container page">
      <h1>Search a book</h1>
      <form className="search" onSubmit={handleSubmit}>
        <select value={form.by} onChange={(e) => setForm({ ...form, by: e.target.value })} aria-label="Search by">
          <option value="title">Title</option>
          <option value="author">Author</option>
          <option value="genre">Genre</option>
        </select>
        <input type="search" value={form.q} onChange={(e) => setForm({ ...form, q: e.target.value })} minLength={2} placeholder="Things Fall Apart" aria-label="Search" required />
        <button className="btn btn-primary" disabled={loading}>{loading ? 'Searching...' : 'Search'}</button>
      </form>

      {error && <p className="alert alert-error">{error}</p>}
      {books?.length === 0 && !loading && <p className="empty">No book found. You can still <Link to="/recommend">add it yourself</Link>.</p>}
      <ul className="results">
        {books?.map((book) => (
          <li key={book.work}>
            <Cover book={book} />
            <div>
              <h2>{book.title}</h2>
              <p className="muted">{book.author}{book.year ? `, ${book.year}` : ''}</p>
              {book.bookId && <p><Link to={`/book/${book.bookId}`}>See the recommendations</Link></p>}
              <Link className="btn" to="/recommend" state={{ book }}>Recommend it</Link>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
