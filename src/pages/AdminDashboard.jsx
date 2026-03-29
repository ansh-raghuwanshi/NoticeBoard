import React, { useState, useEffect } from 'react';
import { signOut } from 'firebase/auth';
import { collection, addDoc, serverTimestamp, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { uploadFileToCloudinary } from '../services/cloudinary';
import { LogOut, Plus, Pin, PinOff, Trash2, Calendar, Paperclip, Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { format } from 'date-fns';

const CATEGORIES = ["Academic", "Placement", "Events", "Scholarships", "Sports", "Hostel", "General"];
const URGENCIES = ["Normal", "Important", "Urgent"];

const AdminDashboard = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  
  // Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [urgency, setUrgency] = useState(URGENCIES[0]);
  const [expiryDate, setExpiryDate] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    const q = query(collection(db, 'notices'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const noticesData = [];
      snapshot.forEach(d => noticesData.push({ id: d.id, ...d.data() }));
      setNotices(noticesData);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      // Let the protected route handle redirect
    } catch (e) {
      toast.error('Error signing out');
    }
  };

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    if (selected && selected.size > 10 * 1024 * 1024) { // 10MB limit
      toast.error('File must be smaller than 10MB');
      e.target.value = null;
      return;
    }
    setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title || !description || !expiryDate) {
      toast.error('Please fill required fields.');
      return;
    }

    setSubmitting(true);
    let attachmentUrl = null;

    try {
      if (file) {
        setUploading(true);
        toast.loading('Uploading attachment...', { id: 'upload' });
        attachmentUrl = await uploadFileToCloudinary(file);
        toast.success('Upload complete!', { id: 'upload' });
      }

      await addDoc(collection(db, 'notices'), {
        title,
        description,
        category,
        urgency,
        expiryDate: new Date(expiryDate), // Native Date, stored as Timestamp in FS
        attachmentUrl,
        isPinned: false, // Default is false, admin pins from list
        createdAt: serverTimestamp(),
        authorEmail: auth.currentUser?.email || 'admin@demo.com'
      });

      toast.success('Notice published successfully!');
      
      // Reset form
      setTitle('');
      setDescription('');
      setCategory(CATEGORIES[0]);
      setUrgency(URGENCIES[0]);
      setExpiryDate('');
      setFile(null);
      // Document input clear
      document.getElementById('file-upload').value = '';
      
    } catch (error) {
      console.error(error);
      toast.error(error.message || 'Failed to publish notice');
      toast.dismiss('upload');
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  const togglePin = async (id, currentStatus) => {
    if (!currentStatus) {
      // Trying to pin. Check if already 3 pins
      const pinnedCount = notices.filter(n => n.isPinned).length;
      if (pinnedCount >= 3) {
        toast.error('Maximum 3 notices can be pinned. Unpin one first.');
        return;
      }
    }

    try {
      const docRef = doc(db, 'notices', id);
      await updateDoc(docRef, { isPinned: !currentStatus });
      toast.success(currentStatus ? 'Notice unpinned' : 'Notice pinned');
    } catch (error) {
      toast.error('Failed to update pin status');
    }
  };

  const deleteNotice = async (id) => {
    if (window.confirm("Are you sure you want to delete this notice forever?")) {
      try {
        await deleteDoc(doc(db, 'notices', id));
        toast.success('Notice deleted');
      } catch (err) {
        toast.error('Failed to delete notice');
      }
    }
  };

  const formatTimestamp = (ts) => {
    if (!ts) return '';
    const date = ts?.toDate ? ts.toDate() : new Date(ts);
    return format(date, 'MMM dd, yyyy');
  };

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="text-gradient">Admin Dashboard</h1>
          <p className="text-secondary">Manage campus notices and communications.</p>
        </div>
        <button className="btn btn-secondary" onClick={handleSignOut} style={{ gap: '0.5rem' }}>
          <LogOut size={16} /> Logout
        </button>
      </div>

      <div className="grid-auto" style={{ gridTemplateColumns: 'minmax(350px, 1fr) minmax(400px, 2fr)', alignItems: 'start' }}>
        
        {/* Composer Form */}
        <div className="glass-panel" style={{ padding: '1.5rem', position: 'sticky', top: '100px' }}>
          <h2 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Plus className="text-gradient" /> New Notice
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label className="input-label">Title *</label>
              <input type="text" className="input-field" value={title} onChange={e => setTitle(e.target.value)} required placeholder="e.g., Spring Fest 2026 Schedule" />
            </div>

            <div className="input-group">
              <label className="input-label">Details *</label>
              <textarea className="input-field" value={description} onChange={e => setDescription(e.target.value)} required placeholder="Provide full details here..." />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div className="input-group">
                <label className="input-label">Category *</label>
                <select className="input-field" value={category} onChange={e => setCategory(e.target.value)}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label className="input-label">Urgency *</label>
                <select className="input-field" value={urgency} onChange={e => setUrgency(e.target.value)}>
                  {URGENCIES.map(u => <option key={u} value={u}>{u}</option>)}
                </select>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Expiry Date *</label>
              <input type="date" className="input-field" value={expiryDate} onChange={e => setExpiryDate(e.target.value)} required min={new Date().toISOString().split('T')[0]} />
            </div>

            <div className="input-group" style={{ marginBottom: '2rem' }}>
              <label className="input-label">Attachment (Optional, Image/PDF max 10MB)</label>
              <div className="input-field" style={{ padding: '0.5rem', display: 'flex', alignItems: 'center', background: 'rgba(1,4,9,0.5)' }}>
                <Paperclip size={18} className="text-secondary" style={{ margin: '0 0.5rem' }} />
                <input id="file-upload" type="file" onChange={handleFileChange} accept="image/*,.pdf" style={{ background: 'transparent', color: 'var(--text-primary)', width: '100%', border: 'none', outline: 'none' }} />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? (
                <>
                  <Loader2 className="animate-spin" size={18} /> 
                  {uploading ? 'Uploading File...' : 'Publishing...'}
                </>
              ) : 'Publish Notice'}
            </button>
          </form>
        </div>

        {/* Notices Manager */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="flex-between glass-panel" style={{ padding: '1rem 1.5rem', marginBottom: '0.5rem' }}>
            <h3 style={{ margin: 0 }}>Active Notices</h3>
            <span className="badge badge-category">{notices.length} Total</span>
          </div>

          {loading ? (
            <div className="flex-center" style={{ padding: '3rem', color: 'var(--text-secondary)' }}>Loading records...</div>
          ) : notices.length === 0 ? (
            <div className="glass-panel flex-center" style={{ padding: '3rem', flexDirection: 'column', textAlign: 'center' }}>
              <Calendar size={40} className="text-secondary" style={{ opacity: 0.5, marginBottom: '1rem' }} />
              <p className="text-secondary">No notices published yet.</p>
            </div>
          ) : (
            notices.map(notice => {
              const isExpired = notice.expiryDate && new Date() > (notice.expiryDate?.toDate ? notice.expiryDate.toDate() : new Date(notice.expiryDate));
              let urgencyClass = 'badge-normal';
              if (notice.urgency === 'Important') urgencyClass = 'badge-important';
              if (notice.urgency === 'Urgent') urgencyClass = 'badge-urgent';

              return (
                <div key={notice.id} className="glass-card" style={Object.assign({ padding: '1.25rem' }, isExpired ? { opacity: 0.6 } : {})}>
                  <div className="flex-between" style={{ alignItems: 'flex-start', marginBottom: '0.5rem' }}>
                    
                    <div style={{ flex: 1, paddingRight: '1rem' }}>
                      <div style={{ marginBottom: '0.5rem', display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                        <span className={`badge ${urgencyClass}`}>{notice.urgency}</span>
                        <span className="badge badge-category">{notice.category}</span>
                        {isExpired && <span className="badge badge-normal">Archived</span>}
                        {notice.isPinned && <span className="badge badge-important" style={{ border: 'none', background: 'transparent', padding: 0 }}><Pin size={14} style={{ marginRight: '0.2rem' }}/> Pinned</span>}
                      </div>
                      
                      <h4 style={{ marginBottom: '0.25rem', fontSize: '1.1rem' }}>{notice.title}</h4>
                      <div className="text-secondary" style={{ fontSize: '0.85rem' }}>
                        Posted: {formatTimestamp(notice.createdAt)} &bull; Expires: {formatTimestamp(notice.expiryDate)}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      {!isExpired && (
                        <button 
                          onClick={() => togglePin(notice.id, notice.isPinned)}
                          className="btn" 
                          style={{ padding: '0.5rem', background: notice.isPinned ? 'rgba(209, 138, 56, 0.2)' : 'rgba(255,255,255,0.05)', color: notice.isPinned ? 'var(--accent-orange)' : 'var(--text-secondary)', borderRadius: '8px' }}
                          title={notice.isPinned ? "Unpin Notice" : "Pin Notice (Max 3)"}
                        >
                          {notice.isPinned ? <PinOff size={16} /> : <Pin size={16} />}
                        </button>
                      )}
                      <button 
                        onClick={() => deleteNotice(notice.id)}
                        className="btn btn-danger" 
                        style={{ padding: '0.5rem', borderRadius: '8px' }}
                        title="Delete Permanently"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })
          )}
        </div>

      </div>
    </div>
  );
};

export default AdminDashboard;
