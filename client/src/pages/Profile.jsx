import { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { GENRES } from '../genres';
import RecommendationList from '../components/RecommendationList';

export default function Profile() {
  const { id } = useParams();
  const { user: me, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    setProfile(null);
    api
      .profile(id)
      .then((data) => {
        setProfile(data);
        setItems(data.recommendations);
      })
      .catch((err) => setError(err.message));
  }, [id]);

  const [askLogin, setAskLogin] = useState(false);
  if (askLogin) return <Navigate to="/login" state={{ from: { pathname: `/user/${id}` } }} />;
  if (!profile) return <p className="container page">{error || 'Loading...'}</p>;

  const isMe = me?.id === id;
  const following = me?.following.includes(id);

  const toggleFollow = async () => {
    if (!me) return setAskLogin(true);
    try {
      updateUser(await api.follow(id, !following));
      setProfile((p) => ({ ...p, followers: p.followers + (following ? -1 : 1) }));
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleGenre = async (genre) => {
    const genres = me.genres.includes(genre) ? me.genres.filter((g) => g !== genre) : [...me.genres, genre];
    try {
      updateUser(await api.savePreferences(genres));
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="container page">
      <div className="profile-head">
        <div>
          <h1>{profile.user.name}</h1>
          <p className="muted">{profile.followers} {profile.followers === 1 ? 'follower' : 'followers'} · {items.length} {items.length === 1 ? 'recommendation' : 'recommendations'}</p>
        </div>
        {!isMe && <button className={following ? 'btn' : 'btn btn-primary'} onClick={toggleFollow}>{following ? 'Following' : 'Follow'}</button>}
      </div>
      {error && <p className="alert alert-error">{error}</p>}

      {isMe ? (
        <fieldset className="genres">
          <legend>My favourite genres</legend>
          {GENRES.map((g) => (
            <label key={g}><input type="checkbox" checked={me.genres.includes(g)} onChange={() => toggleGenre(g)} /> {g}</label>
          ))}
        </fieldset>
      ) : (
        profile.user.genres.length > 0 && <p>Likes {profile.user.genres.join(', ')}</p>
      )}

      <h2 className="section-title">Recommendations</h2>
      {items.length === 0 && <p className="muted">No recommendation yet.</p>}
      <RecommendationList items={items} setItems={setItems} />
    </div>
  );
}
