import React, { useState } from 'react';
import { subscribeToNotifications } from '../firebase/messaging';
import { BellRing, CheckCircle2, X } from 'lucide-react';
import toast from 'react-hot-toast';

const CATEGORIES = ["Academic", "Placement", "Events", "Scholarships", "Sports", "Hostel", "General"];

const NotificationSubscribe = ({ isOpen, onClose }) => {
  const [selected, setSelected] = useState([]);
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const toggleCategory = (cat) => {
    if (selected.includes(cat)) {
      setSelected(selected.filter(c => c !== cat));
    } else {
      setSelected([...selected, cat]);
    }
  };

  const handleSubscribe = async () => {
    if (selected.length === 0) {
      toast.error('Please select at least one category to receive push notifications.');
      return;
    }

    setLoading(true);
    try {
      const token = await subscribeToNotifications(selected);
      if (token) {
        toast.success('Successfully subscribed to push notifications!');
        onClose();
      } else {
        toast.error('Failed to get messaging token. Ensure notifications are allowed.');
      }
    } catch (err) {
      toast.error(err.message || 'Error subscribing to notifications');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content glass-card animate-slide-up" style={{ padding: '2rem', position: 'relative' }}>
        <button onClick={onClose} style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'transparent', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <X size={24} />
        </button>

        <div className="flex-center" style={{ marginBottom: '1rem', color: 'var(--accent-blue)' }}>
          <BellRing size={40} />
        </div>
        
        <h2 style={{ textAlign: 'center', marginBottom: '0.5rem' }}>Subscribe to Alerts</h2>
        <p className="text-secondary" style={{ textAlign: 'center', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
          Choose the categories you want to receive real-time push notifications for.
        </p>

        <div style={{ maxHeight: '300px', overflowY: 'auto', marginBottom: '1.5rem', paddingRight: '0.5rem' }}>
          {CATEGORIES.map(cat => {
            const isSelected = selected.includes(cat);
            return (
              <div 
                key={cat} 
                className={`category-toggle ${isSelected ? 'selected' : ''}`}
                onClick={() => toggleCategory(cat)}
              >
                <span style={{ fontWeight: 500 }}>{cat}</span>
                {isSelected && <CheckCircle2 size={20} className="text-gradient" />}
              </div>
            );
          })}
        </div>

        <button 
          className="btn btn-primary" 
          style={{ width: '100%' }}
          onClick={handleSubscribe}
          disabled={loading || selected.length === 0}
        >
          {loading ? 'Setting up...' : 'Confirm Subscription'}
        </button>
      </div>
    </div>
  );
};

export default NotificationSubscribe;
