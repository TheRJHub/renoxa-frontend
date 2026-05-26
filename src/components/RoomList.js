import React from 'react';
import styles from './RoomList.module.css';

const RoomList = ({ rooms, activeRoom, onSelectRoom }) => {
  if (!rooms || rooms.length === 0) {
    return (
      <div className={styles.empty}>
        <p>No rooms yet.</p>
        <button className={styles.createBtn}>Create One</button>
      </div>
    );
  }

  return (
    <div className={styles.list}>
      {rooms.map((room) => (
        <div 
          key={room.id} 
          className={`${styles.roomItem} ${activeRoom?.id === room.id ? styles.active : ''}`}
          onClick={() => onSelectRoom(room)}
        >
          <div className={styles.avatar}>
            {room.name ? room.name[0].toUpperCase() : '#'}
          </div>
          <div className={styles.info}>
            <div className={styles.header}>
              <h4 className={styles.name}>{room.name}</h4>
              <span className={styles.time}>{room.lastMessageTime || ''}</span>
            </div>
            <div className={styles.preview}>
              <p className={styles.lastMsg}>{room.lastMessagePreview || 'No messages yet'}</p>
              {room.unreadCount > 0 && (
                <span className={styles.badge}>{room.unreadCount}</span>
              )}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default RoomList;
