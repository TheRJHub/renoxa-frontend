import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useWebSocket } from '../hooks/useWebSocket';
import * as api from '../services/api';
import RoomList from '../components/RoomList';
import MessageBubble from '../components/MessageBubble';
import TypingIndicator from '../components/TypingIndicator';
import styles from './ChatPage.module.css';

const ChatPage = () => {
  const { user, setUser, logoutUser } = useAuth();
  const [rooms, setRooms] = useState([]);
  const [activeRoom, setActiveRoom] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [inputText, setInputText] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('chats'); // 'chats' or 'profile'
  const [theme, setTheme] = useState(localStorage.getItem('renoxa_theme') || 'dark');
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    bio: user?.bio || 'Available',
    statusMessage: user?.statusMessage || 'Hey there! I am using Renoxa.'
  });
  const [newMessage, setNewMessage] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showThemeMenu, setShowThemeMenu] = useState(false);
  const [roomForm, setRoomForm] = useState({ name: '', description: '', type: 'PUBLIC' });

  const messageEndRef = useRef(null);
  
  // Use the WebSocket hook
  const { 
    isConnected, 
    messages, 
    setMessages, 
    typingUsers, 
    sendMessage, 
    sendTyping 
  } = useWebSocket(activeRoom?.id);

  // Fetch rooms on mount
  useEffect(() => {
    const loadRooms = async () => {
      try {
        const res = await api.getRooms();
        setRooms(res.data);
        if (res.data.length > 0 && !activeRoom) {
          setActiveRoom(res.data[0]);
        }
      } catch (err) {
        console.error('Failed to load rooms:', err);
      }
    };
    loadRooms();
  }, []);

  // Load message history when active room changes
  useEffect(() => {
    if (activeRoom) {
      const loadHistory = async () => {
        try {
          const res = await api.getMessages(activeRoom.id);
          setMessages(res.data);
        } catch (err) {
          console.error('Failed to load history:', err);
        }
      };
      loadHistory();
    }
  }, [activeRoom, setMessages]);

  // Apply theme to body attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('renoxa_theme', theme);
  }, [theme]);

  const handleUpdateProfile = async () => {
    try {
      const response = await api.updateProfile(profileForm);
      setUser({ ...user, ...response.data });
      alert('Profile updated successfully! 🚀');
      setActiveTab('chats');
    } catch (err) {
      console.error('Update failed:', err);
      alert('Failed to update profile.');
    }
  };

  const handleCreateRoom = async () => {
    try {
      const res = await api.createRoom({
        name: roomForm.name,
        description: roomForm.description,
        type: 'PUBLIC',
        memberIds: [] // Backend handles adding creator
      });
      setRooms([res.data, ...rooms]);
      setShowCreateModal(false);
      setRoomForm({ name: '', description: '', type: 'PUBLIC' });
      setActiveRoom(res.data);
    } catch (err) {
      console.error('Room creation failed:', err);
      alert('Could not create room.');
    }
  };

  // Handle online users
  useEffect(() => {
    const fetchOnline = async () => {
      try {
        const res = await api.getOnlineUsers();
        setOnlineUsers(res.data);
      } catch (err) {
        console.error('Failed to load online users:', err);
      }
    };
    fetchOnline();
    const interval = setInterval(fetchOnline, 10000);
    return () => clearInterval(interval);
  }, []);

  // Auto-scroll to bottom
  useEffect(() => {
    messageEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    
    sendMessage(inputText.trim());
    setInputText('');
    sendTyping(false);
  };

  const handleTyping = (e) => {
    setInputText(e.target.value);
    // Debounce typing indicator if needed, but for now simple:
    if (e.target.value.length > 0) {
      sendTyping(true);
    } else {
      sendTyping(false);
    }
  };

  const handleRoomSelect = (room) => {
    setActiveRoom(room);
  };

  const handleSendMessage = (e) => { // New function for sending messages in the new layout
    e.preventDefault();
    if (!newMessage.trim()) return;
    sendMessage(newMessage.trim());
    setNewMessage('');
    sendTyping(false);
  };

  const handlePrivateChat = async (userId) => {
    try {
      const res = await api.startPrivateChat(userId);
      setActiveRoom(res.data);
      setRooms(prev => {
        if (!prev.find(r => r.id === res.data.id)) return [res.data, ...prev];
        return prev;
      });
    } catch (err) {
      console.error('Failed to start private chat:', err);
    }
  };

  const logout = () => {
    logoutUser();
  };

  return (
    <div className={styles.appContainer} data-theme={theme}>
      {/* LEFT SIDEBAR - WhatsApp Style */}
      <aside className={`${styles.sidebar} ${!isSidebarOpen ? styles.closed : ''}`}>
        <header className={styles.sidebarHeader}>
          <div className={styles.logo}>
            <div className={styles.iconPulse}>⚡</div>
            <h1>Renoxa<span>Chat</span></h1>
          </div>
          <div className={styles.searchBox}>
            <div className={styles.searchInputWrapper}>
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              <input 
                type="text" 
                placeholder="Search channels & users..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>
        </header>

        <div className={styles.chatListScroll}>
          <div className={styles.sectionLabel}>YOUR CHATS</div>
          <div className={styles.roomList}>
            {rooms.length === 0 ? (
              <div className={styles.emptyPrompt}>
                <p>No rooms found</p>
                <button onClick={() => setShowCreateModal(true)}>Create One</button>
              </div>
            ) : (
              rooms.map(room => (
                <div 
                  key={room.id} 
                  className={`${styles.roomItem} ${activeRoom?.id === room.id ? styles.activeRoom : ''}`}
                  onClick={() => setActiveRoom(room)}
                >
                  <div className={styles.roomAvatar}>
                    {room.name[0].toUpperCase()}
                  </div>
                  <div className={styles.roomInfo}>
                    <div className={styles.roomNameRow}>
                      <span className={styles.roomName}>{room.name}</span>
                      <span className={styles.roomTimestamp}>Just now</span>
                    </div>
                    <div className={styles.roomPreview}>
                      {room.lastMessage?.content || 'Click to start chatting...'}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className={styles.sectionLabel}>ONLINE USERS</div>
          <div className={styles.onlineList}>
            {onlineUsers.filter(u => u.username !== user?.username).map(u => (
              <div key={u.id} className={styles.onlineUserItem} onClick={() => handlePrivateChat(u.id)}>
                <div className={styles.tinyAvatar}>{u.username[0].toUpperCase()}</div>
                <div className={styles.onlineUserInfo}>
                  <span>{u.username}</span>
                  <div className={styles.userDot}></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <footer className={styles.sidebarFooter}>
          <div className={styles.footerRow}>
            <div className={styles.userSnippet} onClick={() => setActiveTab('profile')}>
              <div className={styles.userAvatar}>
                {user?.username ? user.username[0].toUpperCase() : '?'}
              </div>
              <div className={styles.userInfo}>
                <div className={styles.userName}>{user?.username}</div>
                <div className={styles.userStatus}>Online</div>
              </div>
            </div>
            <div className={styles.footerActions}>
              <div className={styles.themeDropdownWrapper}>
                <button className={styles.footerActionBtn} onClick={() => setShowThemeMenu(!showThemeMenu)}>🎨 Mode</button>
                {showThemeMenu && (
                  <div className={styles.dropdownContentUp}>
                    <button onClick={() => { setTheme('light'); setShowThemeMenu(false); }}>☀️ Light</button>
                    <button onClick={() => { setTheme('grey'); setShowThemeMenu(false); }}>🌑 Grey</button>
                    <button onClick={() => { setTheme('dark'); setShowThemeMenu(false); }}>🌙 Night</button>
                  </div>
                )}
              </div>
              <button onClick={logoutUser} className={styles.logoutBtnIcon} title="Logout">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"></path></svg>
              </button>
            </div>
          </div>
        </footer>
      </aside>

      {/* Main Content Area */}
      <div className={styles.mainWrapper}>
        {activeTab === 'profile' ? (
          <aside className={styles.rightPanel}>
            <div className={styles.panelHeader}>
              <h3>Your Profile</h3>
              <button className={styles.closeBtn} onClick={() => setActiveTab('chats')}>&times;</button>
            </div>
            <div className={styles.panelContent}>
              <div className={styles.profileHero}>
                <div className={styles.largeAvatar}>
                  {user?.username ? user.username[0].toUpperCase() : '?'}
                </div>
                <h2 className={styles.profileName}>{user?.fullName || user?.username}</h2>
                <div className={styles.platformIdBadge}>{user?.platformId}</div>
                <p className={styles.profileStatus}>{user?.statusMessage || 'Available'}</p>
              </div>

              <div className={styles.fieldGroup}>
                <label>Bio</label>
                <textarea 
                  value={profileForm.bio}
                  onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                  placeholder="Tell us about yourself..."
                />
              </div>

              <div className={styles.fieldGroup}>
                <label>Status</label>
                <select 
                  value={profileForm.statusMessage}
                  onChange={(e) => setProfileForm({ ...profileForm, statusMessage: e.target.value })}
                >
                  <option value="Available">Available</option>
                  <option value="Busy">Busy</option>
                  <option value="In a meeting">In a meeting</option>
                  <option value="At gym">At gym</option>
                  <option value="Sleeping">Sleeping</option>
                </select>
              </div>

              <button className={styles.saveProfileBtn} onClick={handleUpdateProfile}>Update Profile</button>
            </div>
          </aside>
        ) : null}

      {/* MAIN CHAT AREA - WhatsApp Style */}
      <main className={styles.chatWindow}>
        {activeRoom ? (
          <>
            <header className={styles.chatHeader}>
              <div className={styles.activeRoomInfo}>
                <div className={styles.headerAvatar}>{activeRoom.name[0].toUpperCase()}</div>
                <div>
                  <h4>{activeRoom.name}</h4>
                  <p className={styles.onlineStatus}>online</p>
                </div>
              </div>
              <div className={styles.chatHeaderActions}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className={styles.headerIcon}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" className={styles.headerIcon}><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z"></path></svg>
              </div>
            </header>

            <div className={styles.messagesContainer}>
              <div className={styles.messagesList}>
                {messages.map((msg, i) => (
                  <MessageBubble 
                    key={msg.id || i} 
                    message={msg} 
                    isOwn={msg.senderUsername === user?.username} 
                  />
                ))}
                <div ref={messageEndRef} />
              </div>
            </div>

            <footer className={styles.chatFooter}>
              <div className={styles.inputTools}>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"></path></svg>
              </div>
              <form onSubmit={handleSendMessage} className={styles.messageForm}>
                <input 
                  type="text" 
                  placeholder="Type a message" 
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                />
                <button type="submit" disabled={!newMessage.trim()}>
                  <svg fill="currentColor" viewBox="0 0 21 21"><path d="M17.857 3.321a.75.75 0 00-1.072-.179l-14 10.5a.75.75 0 00.357 1.34l5.357.714.714 5.357a.75.75 0 001.34.357l10.5-14a.75.75 0 00-.179-1.072z"></path></svg>
                </button>
              </form>
            </footer>
          </>
        ) : (
          <div className={styles.noActiveRoom}>
            <div className={styles.iconPulseLarge}>⚡</div>
            <h2>Welcome, <span className={styles.userNameHighlight}>{user?.fullName?.split(' ')[0] || user?.username}!</span></h2>
            <p>Ready to jump back into the conversation at Renoxa?</p>
            <div className={styles.startAction}>
              <button onClick={() => setIsSidebarOpen(true)}>👉 Select a room to start messaging</button>
            </div>
          </div>
        )}
      </main>
      </div> {/* End mainWrapper */}

      {/* CREATE ROOM MODAL (Mock) */}
      {showCreateModal && (
        <div className={styles.modalOverlay}>
          <div className={styles.modal}>
            <h3>Create New Room</h3>
            <div className={styles.modalField}>
              <label>Room Name</label>
              <input 
                type="text" 
                placeholder="e.g. Renoxa Fam" 
                value={roomForm.name}
                onChange={(e) => setRoomForm({...roomForm, name: e.target.value})}
              />
            </div>
            <div className={styles.modalField}>
              <label>Description (Optional)</label>
              <textarea 
                placeholder="What's this room about?" 
                value={roomForm.description}
                onChange={(e) => setRoomForm({...roomForm, description: e.target.value})}
              />
            </div>
            <div className={styles.modalActions}>
              <button onClick={() => setShowCreateModal(false)} className={styles.cancelBtn}>Cancel</button>
              <button 
                className={styles.primary} 
                onClick={handleCreateRoom}
                disabled={!roomForm.name}
              >
                Create Room
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatPage;
