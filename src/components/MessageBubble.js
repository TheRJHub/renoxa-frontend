import React from 'react';
import styles from './MessageBubble.module.css';

const MessageBubble = ({ message, isOwn }) => {
  const { content, senderUsername, sentAt, type } = message;
  
  // Format time
  const formatTime = (ts) => {
    if (!ts) return '';
    const date = new Date(ts);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // System message (JOIN/LEAVE)
  if (type === 'JOIN' || type === 'LEAVE') {
    return (
      <div className={styles.systemMessage}>
        <span className={styles.systemText}>
          {senderUsername} {type === 'JOIN' ? 'joined 👋' : 'left'}
        </span>
      </div>
    );
  }

  return (
    <div className={`${styles.messageWrapper} ${isOwn ? styles.own : styles.other}`}>
      {!isOwn && (
        <div className={styles.senderAvatar}>
          {message.senderUsername ? message.senderUsername[0].toUpperCase() : '?'}
        </div>
      )}
      <div className={`${styles.bubble} ${isOwn ? styles.bubbleOwn : styles.bubbleOther}`}>
        {!isOwn && <div className={styles.senderName}>{message.senderUsername}</div>}
        <div className={styles.content}>
          {message.content}
          <span className={styles.timestamp}>
            {formatTime(message.sentAt || new Date())}
            {isOwn && <span className={styles.readStatus}>✓✓</span>}
          </span>
        </div>
        <div className={styles.tail}></div>
      </div>
    </div>
  );
};

// Helper to generate consistent colors for avatars
const getAvatarColor = (name) => {
  if (!name) return '#7c3aed';
  const colors = ['#7c3aed', '#0ea5e9', '#14b8a6', '#f59e0b', '#ef4444', '#ec4899'];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
};

export default MessageBubble;
