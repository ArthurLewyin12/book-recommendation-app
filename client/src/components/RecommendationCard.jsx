import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Message, Trash } from 'iconsax-reactjs';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../genres';
import Cover from './Cover';
import { Stars } from './Stars';

const nameOf = (user) => (user ? <Link to={`/user/${user._id}`}>{user.name}</Link> : 'Deleted user');

export default function RecommendationCard({ item, onChange, onDelete, hideBook }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const { book } = item;
  const liked = user && item.likes.includes(user.id);

  // the API returns the updated recommendation, but not the reasons of the feed
  const run = async (action) => {
    if (!user) return navigate('/login');
    setError('');
    try {
      onChange({ ...(await action()), reasons: item.reasons });
      return true;
    } catch (err) {
      setError(err.message);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (await run(() => api.comment(item._id, text))) setText('');
  };

  const handleDelete = async () => {
    if (!window.confirm('Delete your recommendation?')) return;
    try {
      await api.deleteRecommendation(item._id);
      onDelete(item._id);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <article className={hideBook ? 'reco' : 'reco with-cover'}>
      {!hideBook && <Link to={`/book/${book._id}`}><Cover book={book} /></Link>}
      <div>
        {item.reasons?.length > 0 && <p className="reason">Because {item.reasons.join(' and ')}</p>}
        {!hideBook && (
          <>
            <h2><Link to={`/book/${book._id}`}>{book.title}</Link></h2>
            <p className="muted">{book.author} · {book.genre}</p>
          </>
        )}
        <p className="reco-by"><Stars value={item.rating} /> {nameOf(item.user)} <span className="muted small">{formatDate(item.createdAt)}</span></p>
        <p className="reco-text">{item.text}</p>

        <div className="reco-actions">
          <button className={liked ? 'text-btn liked' : 'text-btn'} aria-pressed={Boolean(liked)} onClick={() => run(() => api.like(item._id, !liked))}>
            <Heart size={20} variant={liked ? 'Bold' : 'Linear'} /> {item.likes.length} {item.likes.length === 1 ? 'like' : 'likes'}
          </button>
          <button className="text-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            <Message size={20} /> {item.comments.length} {item.comments.length === 1 ? 'comment' : 'comments'}
          </button>
          {user && item.user?._id === user.id && (
            <button className="text-btn danger" onClick={handleDelete}><Trash size={20} /> Delete</button>
          )}
        </div>
        {error && <p className="alert alert-error">{error}</p>}

        {open && (
          <div className="comments">
            {item.comments.map((c) => (
              <div key={c._id} className="comment">
                <p><strong>{nameOf(c.user)}</strong> {c.text}</p>
                {user && c.user?._id === user.id && (
                  <button className="icon-btn danger" onClick={() => run(() => api.deleteComment(item._id, c._id))} aria-label="Delete my comment"><Trash size={16} /></button>
                )}
              </div>
            ))}
            {user ? (
              <form onSubmit={handleComment}>
                <input value={text} onChange={(e) => setText(e.target.value)} maxLength={500} placeholder="Add a comment" aria-label="Add a comment" required />
                <button className="btn">Send</button>
              </form>
            ) : (
              <p className="muted"><Link to="/login">Log in</Link> to comment.</p>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
