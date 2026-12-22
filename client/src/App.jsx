import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import { LogoutCurve } from 'iconsax-reactjs';
import { useAuth } from './context/AuthContext';
import Home from './pages/Home';
import Search from './pages/Search';
import Recommend from './pages/Recommend';
import BookPage from './pages/BookPage';
import Profile from './pages/Profile';
import Login from './pages/Login';
import Register from './pages/Register';

function RequireAuth({ children }) {
  const { user } = useAuth();
  const { pathname, state } = useLocation();
  // keep the chosen book, so the form is still filled after the login
  return user ? children : <Navigate to="/login" replace state={{ from: { pathname, state } }} />;
}

export default function App() {
  const { user, loading, logout } = useAuth();
  if (loading) return <p className="container page muted">Loading...</p>;

  return (
    <>
      <header className="header">
        <div className="container">
          <Link to="/" className="logo">Rayon</Link>
          <nav>
            <NavLink to="/search">Search</NavLink>
            <NavLink to="/recommend">Recommend</NavLink>
            {user ? (
              <>
                <NavLink to={`/user/${user.id}`}>{user.name}</NavLink>
                <button className="icon-btn" onClick={logout} aria-label="Log out" title="Log out"><LogoutCurve size={20} /></button>
              </>
            ) : (
              <NavLink to="/login">Log in</NavLink>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/search" element={<Search />} />
          <Route path="/recommend" element={<RequireAuth><Recommend /></RequireAuth>} />
          <Route path="/book/:id" element={<BookPage />} />
          <Route path="/user/:id" element={<Profile />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="container muted small">Book data and covers from Open Library.</footer>
    </>
  );
}
