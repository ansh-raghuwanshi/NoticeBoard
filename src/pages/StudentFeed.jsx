import React, { useState, useEffect, useMemo } from 'react';
import { collection as firestoreCollection, query as firestoreQuery, orderBy as firestoreOrderBy, onSnapshot as firestoreOnSnapshot } from 'firebase/firestore';
import { db } from '../firebase/config';
import NoticeCard from '../components/NoticeCard';
import NotificationSubscribe from '../components/NotificationSubscribe';
import { Search, Filter, BellRing, Pin } from 'lucide-react';

const CATEGORIES = ["All", "Academic", "Placement", "Events", "Scholarships", "Sports", "Hostel", "General"];
const URGENCIES = ["All", "Normal", "Important", "Urgent"];

const StudentFeed = () => {
  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [urgencyFilter, setUrgencyFilter] = useState('All');
  const [showSubscribeModal, setShowSubscribeModal] = useState(false);

  useEffect(() => {
    // Real-time listener for notices
    const q = firestoreQuery(firestoreCollection(db, 'notices'), firestoreOrderBy('createdAt', 'desc'));
    
    const unsubscribe = firestoreOnSnapshot(q, (snapshot) => {
      const noticesData = [];
      snapshot.forEach(doc => {
        noticesData.push({ id: doc.id, ...doc.data() });
      });
      setNotices(noticesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching notices:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Filtering Logic
  const filteredNotices = useMemo(() => {
    return notices.filter(notice => {
      const matchSearch = notice.title.toLowerCase().includes(search.toLowerCase()) || 
                          notice.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'All' || notice.category === categoryFilter;
      const matchUrgency = urgencyFilter === 'All' || notice.urgency === urgencyFilter;
      
      return matchSearch && matchCategory && matchUrgency;
    });
  }, [notices, search, categoryFilter, urgencyFilter]);

  // Separate active and archived
  const { active, archived, pinned } = useMemo(() => {
    const now = new Date();
    const activeRaw = [];
    const archivedList = [];

    // Separate based on expiry
    filteredNotices.forEach(notice => {
      let isExpired = false;
      if (notice.expiryDate) {
        const expDate = notice.expiryDate?.toDate ? notice.expiryDate.toDate() : new Date(notice.expiryDate);
        isExpired = now > expDate;
      }
      
      if (isExpired) {
        archivedList.push(notice);
      } else {
        activeRaw.push(notice);
      }
    });

    // Extract pinned from the raw ALL active notices so pins bypass active filters
    const pinnedList = notices
      .filter(n => {
        let isExp = false;
        if (n.expiryDate) {
           const d = n.expiryDate?.toDate ? n.expiryDate.toDate() : new Date(n.expiryDate);
           isExp = now > d;
        }
        return !isExp && n.isPinned;
      })
      .sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0))
      .slice(0, 3);
      
    // Remove pinned from active to avoid duplicate rendering
    const pinnedIds = pinnedList.map(p => p.id);
    const finalActive = activeRaw.filter(n => !pinnedIds.includes(n.id));

    return { active: finalActive, archived: archivedList, pinned: pinnedList };
  }, [filteredNotices, notices]);

  return (
    <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1 className="text-gradient" style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Campus Feed</h1>
          <p className="text-secondary">Real-time updates, notices, and alerts.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowSubscribeModal(true)} style={{ borderRadius: 'var(--radius-full)' }}>
          <BellRing size={18} /> Get Push Alerts
        </button>
      </div>

      {pinned.length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <div className="flex-center" style={{ justifyContent: 'flex-start', gap: '0.5rem', marginBottom: '1rem', color: 'var(--accent-orange)' }}>
            <Pin size={20} />
            <h2 style={{ fontSize: '1.25rem' }}>Pinned Notices</h2>
          </div>
          <div className="grid-auto">
            {pinned.map(notice => (
              <NoticeCard key={`pinned-${notice.id}`} notice={notice} />
            ))}
          </div>
        </div>
      )}

      {/* Filters Bar */}
      <div className="glass-panel filters-bar">
        <div className="flex-center" style={{ flex: 1, minWidth: '250px', background: 'rgba(1,4,9,0.8)', padding: '0.5rem 1rem', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color)' }}>
          <Search size={18} className="text-secondary" style={{ marginRight: '0.5rem' }} />
          <input 
            type="text" 
            placeholder="Search keywords..." 
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 1, background: 'transparent', border: 'none', color: 'var(--text-primary)', outline: 'none', fontSize: '1rem' }}
          />
        </div>
        
        <div className="flex-center" style={{ gap: '1rem', flexWrap: 'wrap' }}>
          <div className="flex-center" style={{ gap: '0.5rem' }}>
            <Filter size={18} className="text-secondary" />
            <select className="filter-select" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>)}
            </select>
          </div>
          <div className="flex-center" style={{ gap: '0.5rem' }}>
            <span className="text-secondary" style={{ fontSize: '0.85rem' }}>Urgency:</span>
            <select className="filter-select" value={urgencyFilter} onChange={(e) => setUrgencyFilter(e.target.value)}>
              {URGENCIES.map(u => <option key={u} value={u}>{u === 'All' ? 'Any' : u}</option>)}
            </select>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex-center" style={{ padding: '4rem', color: 'var(--text-secondary)' }}>
          <div className="animate-fade-in">Loading real-time feed...</div>
        </div>
      ) : active.length === 0 && archived.length === 0 ? (
        <div className="glass-panel flex-center" style={{ padding: '4rem', flexDirection: 'column', textAlign: 'center' }}>
          <Search size={48} className="text-secondary" style={{ marginBottom: '1rem', opacity: 0.5 }} />
          <h3>No notices found</h3>
          <p className="text-secondary">Try adjusting your filters or search criteria.</p>
        </div>
      ) : (
        <>
          {active.length > 0 && (
            <div style={{ marginBottom: '3rem' }}>
              <div className="grid-auto">
                {active.map(notice => (
                  <NoticeCard key={notice.id} notice={notice} />
                ))}
              </div>
            </div>
          )}

          {archived.length > 0 && (
            <div style={{ marginTop: '4rem' }}>
              <h3 className="text-secondary" style={{ marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                Archived Notices ({archived.length})
              </h3>
              <div className="grid-auto" style={{ opacity: 0.8 }}>
                {archived.map(notice => (
                  <NoticeCard key={notice.id} notice={notice} />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <NotificationSubscribe 
        isOpen={showSubscribeModal} 
        onClose={() => setShowSubscribeModal(false)} 
      />
    </div>
  );
};

export default StudentFeed;
