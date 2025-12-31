import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Layout.css';

const Layout = ({ children, admin = false }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(admin ? '/admin/login' : '/login');
  };

  return (
    <div className="layout">
      <nav className="navbar">
        <div className="container">
          <div className="nav-content">
            <Link to={admin ? "/admin" : "/student"} className="logo">
              <h2>Shayan Quiz</h2>
            </Link>
            <div className="nav-links">
              {admin ? (
                <>
                  <Link to="/admin">Dashboard</Link>
                  <Link to="/admin/courses">Courses</Link>
                  <Link to="/admin/quizzes">Quizzes</Link>
                  <Link to="/admin/students">Students</Link>
                </>
              ) : (
                <>
                  <Link to="/student">Dashboard</Link>
                </>
              )}
              <div className="user-info">
                <span>{user?.name || user?.username}</span>
                <button onClick={handleLogout} className="btn btn-outline">
                  Logout
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>
      <main className="main-content">
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
};

export default Layout;

