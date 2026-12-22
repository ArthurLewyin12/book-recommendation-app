import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import RecommendationList from '../components/RecommendationList';

export default function Home() {
  const { user } = useAuth();
  const [tab, setTab] = useState('feed');
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const personal = Boolean(user) && tab === 'feed';

  useEffect(() => {
    let current = true;
    setItems(null);
    setError('');
    (personal ? api.feed() : api.latest())
      .then((list) => current && setItems(list))
      .catch((err) => current && setError(err.message));
    return () => {
      current = false;
    };
  }, [personal]);

  return (
    <div className="container page">
      <h1>{personal ? 'Books for you' : 'Latest recommendations'}</h1>
      {user ? (
        <div className="tabs">
          <button className={personal ? 'active' : ''} onClick={() => setTab('feed')}>For you</button>
          <button className={personal ? '' : 'active'} onClick={() => setTab('latest')}>Latest</button>
        </div>
      ) : (
        <p className="intro">Find your next book with readers who share your taste. <Link to="/register">Create an account</Link> to get your own feed.</p>
      )}
      {personal && user.genres.length === 0 && (
        <p className="note"><Link to={`/user/${user.id}`}>Choose your favourite genres</Link> to get better recommendations.</p>
      )}
      {error && <p className="alert alert-error">{error}</p>}
      {!items && !error && <p className="muted">Loading...</p>}
      {items?.length === 0 && (
        <p className="empty">{personal ? 'Nobody else has recommended a book yet.' : 'No recommendation yet.'} <Link to="/search">Find a book to recommend</Link></p>
      )}
      {items && <RecommendationList items={items} setItems={setItems} />}
    </div>
  );
}
