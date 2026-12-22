import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import Cover from '../components/Cover';
import RecommendationList from '../components/RecommendationList';
import { StarInput, Stars } from '../components/Stars';

export default function BookPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [book, setBook] = useState(null);
  const [items, setItems] = useState([]);
  const [myRating, setMyRating] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    setBook(null);
    setError('');
    api
      .book(id)
      .then((data) => {
        setBook(data.book);
        setItems(data.recommendations);
        setMyRating(data.myRating);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const rate = async (value) => {
    setError('');
    try {
      setBook(await api.rate(id, value));
      setMyRating(value);
    } catch (err) {
      setError(err.message);
    }
  };

  if (!book) return <p className="container page">{error || 'Loading...'}</p>;

  return (
    <div className="container page">
      <div className="book">
        <Cover book={book} size="L" />
        <div>
          <h1>{book.title}</h1>
          <p className="muted">{book.author} · {book.genre}</p>
          <p className="average">
            <Stars value={book.ratingAverage} size={20} /> <strong>{book.ratingAverage}</strong> ({book.ratingCount} {book.ratingCount === 1 ? 'rating' : 'ratings'})
          </p>
          {book.description && <p className="description">{book.description}</p>}
          {user ? <StarInput legend="Your rating" value={myRating} onChange={rate} /> : <p><Link to="/login" state={{ from: { pathname: `/book/${id}` } }}>Log in</Link> to rate this book.</p>}
          {error && <p className="alert alert-error">{error}</p>}
        </div>
      </div>
      <h2 className="section-title">Recommendations</h2>
      {items.length === 0 && <p className="muted">No recommendation for this book.</p>}
      <RecommendationList items={items} setItems={setItems} hideBook />
    </div>
  );
}
