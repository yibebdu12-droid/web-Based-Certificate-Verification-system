import { useState, useEffect } from 'react';
import axios from 'axios';
import { useLanguage } from '../../context/LanguageContext';

const Messages = () => {
  const { t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => { loadMessages(); }, []);

  const loadMessages = async () => {
    setLoading(true);
    try {
      const res = await axios.get('/api/contact');
      setMessages(res.data.data || []);
    } catch (err) {
      console.error('Failed to load messages:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExpand = (id) => {
    setExpandedId(prev => prev === id ? null : id);
  };

  const STATUS_STYLE = {
    UNREAD:  { bg: '#fff3e0', color: '#e65100', border: '#ffcc80' },
    READ:    { bg: '#e3f2fd', color: '#1565c0', border: '#90caf9' },
    REPLIED: { bg: '#e8f5e9', color: '#2e7d32', border: '#a5d6a7' },
  };

  return (
    <div className="container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <h2 style={{ margin: 0 }}>💬 {t('feedbackTitle')}</h2>
        <button
          onClick={loadMessages}
          className="btn btn-secondary"
          style={{ fontSize: 13 }}
        >🔄 {t('feedbackRefresh')}</button>
      </div>

      {loading ? (
        <div className="loading">{t('feedbackLoading')}</div>
      ) : messages.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', color: '#888', padding: 48 }}>
          <div style={{ fontSize: 52, marginBottom: 14 }}>📭</div>
          <p style={{ fontSize: 15 }}>{t('feedbackNoMessages')}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {messages.map(msg => {
            const sc = STATUS_STYLE[msg.status] || STATUS_STYLE.READ;
            const isExpanded = expandedId === msg.id;

            return (
              <div
                key={msg.id}
                className="card"
                style={{
                  marginBottom: 0,
                  border: `1.5px solid ${sc.border}`,
                  background: isExpanded ? '#fff' : sc.bg,
                  transition: 'background 0.2s',
                  cursor: 'pointer',
                }}
                onClick={() => handleExpand(msg.id)}
              >
                {/* Row summary */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, flex: 1, minWidth: 0 }}>
                    {/* Status badge */}
                    <span style={{
                      background: sc.bg, color: sc.color, border: `1px solid ${sc.border}`,
                      borderRadius: 12, padding: '2px 10px', fontSize: 11, fontWeight: 700,
                      whiteSpace: 'nowrap', flexShrink: 0
                    }}>{msg.status}</span>

                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontWeight: 700, fontSize: 14, color: '#1a237e',
                        whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
                      }}>
                        {msg.subject}
                      </div>
                      <div style={{ fontSize: 12, color: '#6b7280' }}>
                        {t('feedbackFrom')}: <strong>{msg.name}</strong> &lt;{msg.email}&gt;
                        &nbsp;·&nbsp;{new Date(msg.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: 16, color: '#9ca3af', flexShrink: 0 }}>
                    {isExpanded ? '▲' : '▼'}
                  </span>
                </div>

                {/* Expanded message body */}
                {isExpanded && (
                  <div
                    style={{ marginTop: 16, borderTop: '1px solid #e5e7eb', paddingTop: 16 }}
                    onClick={e => e.stopPropagation()}
                  >
                    <div style={{
                      background: '#f9fafb', borderRadius: 8, padding: '14px 16px',
                      fontSize: 14, lineHeight: 1.8, color: '#374151',
                      whiteSpace: 'pre-wrap'
                    }}>
                      {msg.message}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Messages;
