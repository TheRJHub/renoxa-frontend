import React from 'react';
import styles from './TypingIndicator.module.css';

const TypingIndicator = ({ users }) => {
  if (!users || users.length === 0) return null;

  return (
    <div className={styles.container}>
      <div className={styles.dots}>
        <div className={styles.dot}></div>
        <div className={styles.dot}></div>
        <div className={styles.dot}></div>
      </div>
      <span className={styles.text}>
        {users.length === 1 
          ? `${users[0].username} is typing...`
          : `${users.length} users are typing...`}
      </span>
    </div>
  );
};

export default TypingIndicator;
