import React, { useState } from 'react';
import { 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Mail, Key, LayoutGrid, User } from 'lucide-react';

const Auth = () => {
  const [activeTab, setActiveTab] = useState('student'); // 'student' or 'admin'
  const [isAdminLogin, setIsAdminLogin] = useState(true); // true = Login, false = Sign Up
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const ADMIN_EMAIL = 'anshraghuwansh12@gmail.com';

  const handleGoogleAuth = async () => {
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      toast.success('Successfully authenticated via Google!');
      navigate('/');
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Google authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminAuth = async (e) => {
    e.preventDefault();
    if (email !== ADMIN_EMAIL) {
      toast.error(`Only ${ADMIN_EMAIL} is authorized for Admin access.`);
      return;
    }

    setLoading(true);
    try {
      if (isAdminLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        toast.success('Admin login successful!');
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        toast.success('Admin account created successfully!');
      }
      navigate('/admin');
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container flex-center" style={{ minHeight: '80vh', padding: '2rem' }}>
      <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '0' }}>
        
        {/* Header Tabs */}
        <div style={{ display: 'flex', borderBottom: '1px solid var(--border-color)' }}>
          <button 
            className={`btn ${activeTab === 'student' ? '' : 'btn-secondary'}`} 
            style={{ flex: 1, borderRadius: 'var(--radius-md) 0 0 0', padding: '1rem', background: activeTab === 'student' ? 'transparent' : 'rgba(0,0,0,0.2)', border: 'none', borderBottom: activeTab === 'student' ? '2px solid var(--accent-blue)' : '2px solid transparent' }}
            onClick={() => setActiveTab('student')}
          >
            <LayoutGrid size={18} style={{ marginRight: '0.5rem' }}/> Student
          </button>
          <button 
            className={`btn ${activeTab === 'admin' ? '' : 'btn-secondary'}`}
            style={{ flex: 1, borderRadius: '0 var(--radius-md) 0 0', padding: '1rem', background: activeTab === 'admin' ? 'transparent' : 'rgba(0,0,0,0.2)', border: 'none', borderBottom: activeTab === 'admin' ? '2px solid var(--accent-orange)' : '2px solid transparent' }}
            onClick={() => setActiveTab('admin')}
          >
            <Key size={18} style={{ marginRight: '0.5rem' }}/> Admin
          </button>
        </div>

        <div style={{ padding: '2rem' }}>
          {activeTab === 'student' ? (
            <div className="flex-center" style={{ flexDirection: 'column', textAlign: 'center' }}>
              <div style={{ padding: '1rem', background: 'rgba(88, 166, 255, 0.1)', borderRadius: '50%', marginBottom: '1.5rem' }}>
                <User size={48} className="text-gradient" />
              </div>
              <h2 style={{ marginBottom: '0.5rem' }}>Student Access</h2>
              <p className="text-secondary" style={{ marginBottom: '2rem', fontSize: '0.9rem' }}>
                Join the network to view real-time notices and subscribe to pushed alerts.
              </p>
              
              <button 
                onClick={handleGoogleAuth}
                className="btn btn-secondary" 
                style={{ width: '100%', padding: '0.85rem', display: 'flex', justifyContent: 'center', gap: '0.75rem', background: 'rgba(255,255,255,0.05)' }}
                disabled={loading}
              >
                {loading ? 'Connecting...' : (
                  <>
                    <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" style={{ width: '18px' }}/>
                    Continue with Google
                  </>
                )}
              </button>
              <p style={{ marginTop: '1.5rem', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                If you don't have an account, one will be created automatically.
              </p>
            </div>
          ) : (
            <div className="animate-fade-in">
              <h2 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>
                {isAdminLogin ? 'Admin Login' : 'Admin Sign Up'}
              </h2>
              <p className="text-secondary" style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
                Authorized personnel portal.
              </p>

              <form onSubmit={handleAdminAuth}>
                <div className="input-group">
                  <label className="input-label">Email Address</label>
                  <div style={{ position: 'relative' }}>
                    <Mail size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input 
                      type="email" 
                      className="input-field" 
                      style={{ paddingLeft: '2.5rem' }}
                      placeholder={ADMIN_EMAIL} 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Password</label>
                  <div style={{ position: 'relative' }}>
                    <Key size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-secondary)' }} />
                    <input 
                      type="password" 
                      className="input-field" 
                      style={{ paddingLeft: '2.5rem' }}
                      placeholder="••••••••" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                
                <button 
                  type="submit" 
                  className="btn btn-primary" 
                  style={{ width: '100%', marginTop: '1rem', padding: '0.85rem', background: 'linear-gradient(135deg, var(--accent-orange), var(--accent-red))', boxShadow: '0 4px 14px 0 rgba(209, 138, 56, 0.39)' }}
                  disabled={loading}
                >
                  {loading ? 'Authenticating...' : (isAdminLogin ? 'Login to Dashboard' : 'Create Admin Account')}
                </button>
              </form>

              <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.85rem' }}>
                <span className="text-secondary">
                  {isAdminLogin ? "Don't have the master account yet? " : "Already created the master account? "}
                </span>
                <button 
                  type="button" 
                  onClick={() => setIsAdminLogin(!isAdminLogin)}
                  style={{ background: 'none', border: 'none', color: 'var(--accent-orange)', cursor: 'pointer', fontWeight: 600, padding: 0 }}
                >
                  {isAdminLogin ? "Sign Up" : "Log In"}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
