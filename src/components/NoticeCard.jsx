import React from 'react';
import { Clock, Calendar, Paperclip, Pin } from 'lucide-react';
import { format } from 'date-fns';

const NoticeCard = ({ notice }) => {
  const {
    title,
    description,
    category,
    urgency,
    createdAt,
    expiryDate,
    attachmentUrl,
    isPinned
  } = notice;

  // Determine badge styles based on urgency
  let urgencyClass = 'badge-normal';
  if (urgency === 'Important') urgencyClass = 'badge-important';
  if (urgency === 'Urgent') urgencyClass = 'badge-urgent';

  const formatTimestamp = (timestamp) => {
    if (!timestamp) return 'Invalid Date';
    // Handle both Firestore Timestamp objects and regular JS Date objects/strings
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp);
    if (isNaN(date)) return 'Invalid Date';
    return format(date, 'MMM dd, yyyy');
  };

  const isExpired = expiryDate && new Date() > (expiryDate?.toDate ? expiryDate.toDate() : new Date(expiryDate));

  return (
    <div className={`glass-card ${isExpired ? 'opacity-50' : ''}`} style={isExpired ? {opacity: 0.6} : {}}>
      <div className="glass-card-inner">
        {isPinned && <Pin className="pin-icon" size={20} />}
        
        <div className="notice-card-header">
          <div>
            <span className={`badge ${urgencyClass}`} style={{ marginBottom: '0.5rem', display: 'inline-block' }}>
              {urgency}
            </span>
            <span className="badge badge-category" style={{ marginLeft: '0.5rem' }}>
              {category}
            </span>
            {isExpired && (
              <span className="badge badge-normal" style={{ marginLeft: '0.5rem' }}>
                Archived
              </span>
            )}
          </div>
        </div>
        
        <h3 style={{ marginBottom: '0.75rem', paddingRight: isPinned ? '1.5rem' : '0' }}>
          {title}
        </h3>
        
        <p className="text-secondary" style={{ fontSize: '0.95rem', flexGrow: 1, whiteSpace: 'pre-line' }}>
          {description}
        </p>

        {attachmentUrl && (
          <div>
            <a 
              href={attachmentUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="attachment-link"
            >
              <Paperclip size={16} /> View Attached File
            </a>
          </div>
        )}

        <div className="notice-meta">
          <span>
            <Clock size={14} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
            Posted {formatTimestamp(createdAt)}
          </span>
          {expiryDate && !isExpired && (
            <span>
              <Calendar size={14} style={{ marginRight: '0.35rem', verticalAlign: 'middle' }} />
              Expires {formatTimestamp(expiryDate)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoticeCard;
