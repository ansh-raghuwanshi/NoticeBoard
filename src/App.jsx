import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Link, Outlet, useNavigate, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Bell, LayoutDashboard, LogOut } from 'lucide-react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase/config';

import StudentFeed from './pages/StudentFeed';
import Auth from './pages/Auth';
import AdminDashboard from './pages/AdminDashboard';

const ADMIN_EMAIL = 'anshraghuwansh12@gmail.com';

const MainLayout = ({ user }) => {
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  const handleLogout = () => {
    signOut(auth);
  };

  return (
    <>
      <header className="app-header">
        <div className="container" style={{ padding: '0 1rem' }}>
          <Link to="/" className="nav-brand">
            <Bell className="text-gradient" size={24} />
            <span className="text-gradient">Campus Alerts</span>
          </Link>
          <nav className="nav-links">
            <Link to="/" className="nav-link">Home Feed</Link>
            
            {isAdmin && (
              <Link to="/admin" className="nav-link" style={{ color: 'var(--accent-orange)' }}>
                <LayoutDashboard size={18} /> Dashboard
              </Link>
            )}
            
            {user && (
              <button onClick={handleLogout} className="btn btn-secondary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.85rem' }}>
                <LogOut size={16} /> Logout
              </button>
            )}
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
};

// Protects all routes inside it. Redirects to /auth if not logged in.
const ProtectedSession = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        navigate('/auth');
      }
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, [navigate]);

  if (loading) return <div className="container flex-center" style={{minHeight: '80vh'}}>Loading secure portal...</div>;
  if (!user) return null;
  
  // Clone the children to pass the user object down so MainLayout can use it
  return React.cloneElement(children, { user });
};

// Further restricts a route to only the Admin email
const RequireAdmin = ({ children, user }) => {
  if (user?.email !== ADMIN_EMAIL) {
    return (
      <div className="container flex-center" style={{ minHeight: '60vh', flexDirection: 'column' }}>
        <h2 className="text-secondary">Access Denied</h2>
        <p>You do not have administrator privileges to view this page.</p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>Return to Feed</Link>
      </div>
    );
  }
  return children;
};

// Global User Wrapper purely to get the user state for the child components inside RequireAdmin
const AdminWrapper = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  if (loading) return <div className="container flex-center" style={{minHeight: '80vh'}}>Verifying permissions...</div>;
  
  return <RequireAdmin user={user}>{children}</RequireAdmin>;
};


const App = () => {
  return (
    <BrowserRouter>
      <Toaster position="bottom-right" toastOptions={{ 
        style: { background: '#161b22', color: '#f0f6fc', border: '1px solid rgba(255,255,255,0.1)' } 
      }} />
      <Routes>
        {/* Public / Unauthenticated Auth Gateway */}
        <Route path="/auth" element={<Auth />} />

        {/* Global Protected Routes */}
        <Route element={
          <ProtectedSession>
            <MainLayout />
          </ProtectedSession>
        }>
          <Route path="/" element={<StudentFeed />} />
          
          {/* Admin Protected Dashboard Route */}
          <Route path="/admin" element={
            <AdminWrapper>
              <AdminDashboard />
            </AdminWrapper>
          } />
        </Route>
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
