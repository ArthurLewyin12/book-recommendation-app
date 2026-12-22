import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { GENRES } from '../genres';
import { StarInput } from '../components/Stars';

export default function Recommend() {
  const navigate = useNavigate();
  const { state } = useLocation();
  const book = state?.book;
  const [form, setForm] = useState({ title: book?.title ?? '', author: book?.author ?? '', genre: '', description: '', text: '', rating: 0 });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  // the description is optional, so an error here is not shown
  useEffect(() => {
    if (!book?.work) return;
    api
      .description(book.work)
      .then(({ description }) => setForm((f) => ({ ...f, description: f.description || description })))
      .catch(() => {});
  }, [book?.work]);

  const update = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.rating) return setError('Choose a rating');
    setSaving(true);
    setError('');
    try {
      const saved = await api.recommend({ ...form, coverId: book?.coverId ?? null });
      navigate(`/book/${saved.book._id}`);
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <div className="container page narrow">
      <h1>Recommend a book</h1>
      {!book && <p className="muted"><Link to="/search">Search the book first</Link> to get its cover and description, or fill in the form yourself.</p>}
      <form className="panel" onSubmit={handleSubmit}>
        <label>Title<input name="title" value={form.title} onChange={update} maxLength={200} required /></label>
        <label>Author<input name="author" value={form.author} onChange={update} maxLength={120} required /></label>
        <label>
          Genre
          <select name="genre" value={form.genre} onChange={update} required>
            <option value="">Choose a genre</option>
            {GENRES.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label>Description<textarea name="description" rows="4" value={form.description} onChange={update} maxLength={2000} placeholder="What is it about? (optional)" /></label>
        <label>Why do you recommend it?<textarea name="text" rows="4" value={form.text} onChange={update} maxLength={1000} required /></label>
        <StarInput legend="Your rating" value={form.rating} onChange={(rating) => setForm({ ...form, rating })} />
        {error && <p className="alert alert-error">{error}</p>}
        <button className="btn btn-primary full" disabled={saving}>{saving ? 'Saving...' : 'Publish'}</button>
      </form>
    </div>
  );
}
