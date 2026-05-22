import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import socket from './socket';
import { API_BASE_URL, endpoints } from './api';
import ReportModal from './ReportModal';
import MediaPanel from './MediaPanel';
import './Messages.css';

function Messages({ user, initialRecipient = null }) {
    const navigate = useNavigate();
    const [conversations, setConversations] = useState([]);
    const [messages, setMessages] = useState([]);
    const [activeChat, setActiveChat] = useState(null);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [lockMessage, setLockMessage] = useState('');
    
    const activeChatRef = useRef(null);
    const scrollRef = useRef();
    const fileInputRef = useRef();

    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        activeChatRef.current = activeChat;
    }, [activeChat]);

    const fetchConversations = useCallback(async () => {
        if (!user) return;
        try {
            const res = await fetch(endpoints.messages.conversations(user.user_id));
            const data = await res.json();
            setConversations(data);
        } catch (e) {
            console.error("Error fetching conversations:", e);
        }
    }, [user]);

    useEffect(() => {
        if (!user) return;

        const onConnect = () => {
            console.log('Socket Connected. Joining room:', user.user_id);
            socket.emit('join_room', user.user_id);
        };

        const onReceiveMessage = (data) => {
            setMessages(prev => {
                if (data.clientId) {
                    const idx = prev.findIndex(m => m.clientId === data.clientId);
                    if (idx !== -1) {
                        const updated = [...prev];
                        updated[idx] = { ...data, status: 'delivered' };
                        return updated;
                    }
                }
                if (prev.some(m => m.id === data.id)) return prev;
                const currentId = activeChatRef.current?.user_id || activeChatRef.current?.id;
                if (currentId && (data.sender_id === currentId || data.receiver_id === currentId)) {
                    return [...prev, { ...data, status: 'delivered' }];
                }
                return prev;
            });
            fetchConversations();
        };

        socket.on('connect', onConnect);
        socket.on('receive_message', onReceiveMessage);
        if (socket.connected) onConnect();
        fetchConversations();

        return () => {
            socket.off('connect', onConnect);
            socket.off('receive_message', onReceiveMessage);
        };
    }, [user, fetchConversations]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    useEffect(() => {
        if (initialRecipient && user) {
            const targetId = initialRecipient.user_id || initialRecipient.id;
            const existing = conversations.find(c => (c.user_id || c.id) === targetId);
            if (existing) {
                if ((activeChat?.user_id || activeChat?.id) !== targetId) selectChat(existing);
            } else {
                setActiveChat({ ...initialRecipient, user_id: targetId });
                setMessages([]);
                if (!conversations.some(c => (c.user_id || c.id) === targetId)) {
                    setConversations(prev => [{
                        ...initialRecipient,
                        user_id: targetId,
                        last_message: 'New connection...',
                        last_time: new Date(),
                        unread_count: 0
                    }, ...prev]);
                }
            }
        }
    }, [initialRecipient, user, conversations.length]);
    const selectChat = async (chatUser) => {
        const targetId = chatUser.user_id || chatUser.id;
        setActiveChat({ ...chatUser, user_id: targetId });
        setLoading(true);
        setIsLocked(false);
        setLockMessage('');
        try {
            const res = await fetch(endpoints.messages.history(user.user_id, targetId));
            const data = await res.json();
            if (res.status === 403) {
                setIsLocked(true);
                setLockMessage(data.message);
                setMessages([]);
            } else {
                setMessages(data.map(m => ({ ...m, status: 'delivered' })));
            }
        } catch (e) {
            console.error("Error history:", e);
        } finally {
            setLoading(false);
        }
    };

    const [pendingAttachment, setPendingAttachment] = useState(null);

    // Modern SVG Icons
    const AttachmentIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m21.44 11.05-9.19 9.19a6 6 0 0 1-8.49-8.49l8.57-8.57A4 4 0 1 1 18 8.84l-8.59 8.51a2 2 0 0 1-2.83-2.83l8.49-8.48"/>
        </svg>
    );

    const SendIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>
        </svg>
    );

    const CloseIcon = () => (
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
        </svg>
    );

    const handleFileSelect = async (e) => {
        const file = e.target.files[0];
        if (!file || !activeChat) return;

        setIsUploading(true);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const res = await fetch(endpoints.messages.upload, {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            
            if (res.ok) {
                setPendingAttachment({
                    url: data.url,
                    type: data.fileType,
                    name: file.name,
                    fileData: file
                });
            } else {
                alert("Upload failed: " + data.message);
            }
        } catch (err) {
            console.error("Upload error:", err);
            alert("Connection error during upload.");
        } finally {
            setIsUploading(false);
            e.target.value = null;
        }
    };

    const sendMessage = (e) => {
        if (e) e.preventDefault();
        if ((!newMessage.trim() && !pendingAttachment) || !activeChat) return;
        const targetId = activeChat.user_id || activeChat.id;
        const clientId = Date.now();
        const messageData = {
            id: clientId,
            sender_id: user.user_id,
            receiver_id: targetId,
            content: newMessage.trim(),
            attachment_url: pendingAttachment?.url || null,
            file_type: pendingAttachment?.type || null,
            created_at: new Date().toISOString(),
            status: 'sending',
            clientId: clientId
        };

        setMessages(prev => [...prev, messageData]);
        setNewMessage('');
        setPendingAttachment(null);
        socket.emit('send_message', messageData);
    };

    const renderFilePreviewOverlay = () => {
        if (!pendingAttachment) return null;
        const staticBase = API_BASE_URL.replace('/api', '');
        const fullUrl = `${staticBase}${pendingAttachment.url}`;
        const isImage = pendingAttachment.type?.startsWith('image/');

        return (
            <div className="file-preview-overlay">
                <div className="overlay-header">
                    <button className="overlay-close" onClick={() => setPendingAttachment(null)}><CloseIcon /></button>
                    <div className="overlay-title">
                        <span>{pendingAttachment.name}</span>
                    </div>
                </div>

                <div className="overlay-main">
                    {isImage ? (
                        <img src={fullUrl} alt="Preview" className="large-preview-img" />
                    ) : (
                        <div className="doc-preview-large">
                            <span className="doc-icon-large">📄</span>
                            <span className="doc-name-large">{pendingAttachment.name}</span>
                        </div>
                    )}
                </div>

                <div className="overlay-footer">
                    <div className="overlay-input-wrap">
                        <input 
                            type="text" 
                            placeholder="Type a message..." 
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                            onKeyPress={e => e.key === 'Enter' && sendMessage()}
                            autoFocus
                        />
                        <button className="overlay-send" onClick={sendMessage}>
                            <SendIcon />
                        </button>
                    </div>
                </div>
            </div>
        );
    };

    const renderMessageContent = (m) => {
        if (m.attachment_url) {
            const staticBase = API_BASE_URL.replace('/api', '');
            const fullUrl = `${staticBase}${m.attachment_url}`;
            
            return (
                <div className="message-content-wrapper">
                    {m.file_type?.startsWith('image/') ? (
                        <div className="message-attachment image">
                            <img src={fullUrl} alt="attachment" onClick={() => window.open(fullUrl, '_blank')} />
                        </div>
                    ) : (
                        <div className="message-attachment file">
                            <a href={fullUrl} target="_blank" rel="noopener noreferrer">
                                <span className="file-icon">📄</span>
                                <span className="file-name">{(m.attachment_url || '').split('/').pop().substring(14)}</span>
                            </a>
                        </div>
                    )}
                    {m.content && <div className="attachment-caption">{m.content}</div>}
                </div>
            );
        }
        return m.content;
    };

    const getAvatar = (conv) => {
        if (conv.profile_picture) {
            const staticBase = API_BASE_URL.replace('/api', '');
            const pfpPath = conv.profile_picture.startsWith('/') ? conv.profile_picture : `/${conv.profile_picture}`;
            return <img src={`${staticBase}${pfpPath}`} alt="" />;
        }
        return conv.full_name ? conv.full_name[0].toUpperCase() : '?';
    };

    const [showMenu, setShowMenu] = useState(false);
    const [showMedia, setShowMedia] = useState(false);
    const menuRef = useRef();
    const [tempReportModal, setTempReportModal] = useState(false);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (menuRef.current && !menuRef.current.contains(event.target)) setShowMenu(false);
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const clearChat = async () => {
        if (window.confirm("Are you sure?")) {
            const targetId = activeChat.user_id || activeChat.id;
            try {
                await fetch(endpoints.messages.clear(user.user_id, targetId), { method: 'DELETE' });
                setMessages([]);
                setShowMenu(false);
                fetchConversations();
            } catch (e) { console.error(e); }
        }
    };

    return (
        <div className="messages-layout">
            <div className="conversation-list">
                <div className="conv-list-header">
                    <h3>Messages</h3>
                    <div style={{ padding: '6px', cursor: 'pointer' }} onClick={fetchConversations}>🔄</div>
                </div>
                <div style={{ flex: 1, overflowY: 'auto' }}>
                    {conversations.map(conv => (
                        <div key={conv.user_id || conv.id} onClick={() => selectChat(conv)} className={`conv-item ${(activeChat?.user_id || activeChat?.id) === (conv.user_id || conv.id) ? 'active' : ''}`}>
                            <div className="conv-avatar">{getAvatar(conv)}</div>
                            <div className="conv-info">
                                <div className="conv-info-top">
                                    <span className="conv-name">{conv.full_name}</span>
                                    <span className="conv-time">{conv.last_time ? new Date(conv.last_time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</span>
                                </div>
                                <p className="conv-last-msg">{conv.last_message}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="chat-area">
                {activeChat ? (
                    <div style={{ display: 'flex', height: '100%', width: '100%' }}>
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
                            <div className="chat-header">
                                <div className="chat-user-info">
                                    <div className="conv-avatar" style={{ width: '40px', height: '40px', fontSize: '14px' }}>{getAvatar(activeChat)}</div>
                                    <div>
                                        <h4>{activeChat.full_name}</h4>
                                        <div className="status-indicator"><span className="status-dot"></span> Online</div>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                                    <div className={`chat-action-icon ${showMedia ? 'active' : ''}`} onClick={() => setShowMedia(!showMedia)} title="Shared Media">🖼️</div>
                                    <div className="chat-menu-container" ref={menuRef}>
                                        <div className="chat-menu-trigger" onClick={() => setShowMenu(!showMenu)}>⋮</div>
                                        {showMenu && (
                                            <div className="chat-dropdown">
                                                <div className="chat-dropdown-item" onClick={() => { setShowMenu(false); navigate(`/profile/${activeChat.user_id || activeChat.id}`) }}>👤 View Profile</div>
                                                <div className="chat-dropdown-item" onClick={() => { setShowMenu(false); setShowMedia(true); }}>🖼️ Media & Links</div>
                                                <div className="chat-dropdown-item danger" onClick={() => { setShowMenu(false); setTempReportModal(true); }}>🚩 Report User</div>
                                                <div className="chat-dropdown-item danger" onClick={clearChat}>🗑️ Clear Chat</div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                            
                            <ReportModal 
                                isOpen={tempReportModal} 
                                onClose={() => setTempReportModal(false)}
                                reporterId={user.user_id}
                                reportedId={activeChat.user_id || activeChat.id}
                                reportedName={activeChat.full_name}
                            />

                            <div ref={scrollRef} className="messages-viewport">
                                {messages.map((m, i) => {
                                    const isMe = m.sender_id === user.user_id;
                                    return (
                                        <div key={i} className={`bubble-wrapper ${isMe ? 'me' : 'other'}`}>
                                            <div className={`message-bubble ${isMe ? 'me' : 'other'}`}>
                                                {renderMessageContent(m)}
                                                <div className="bubble-time">
                                                    {m.created_at ? new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                                                    {isMe && <span className="bubble-status" style={{ color: m.status === 'delivered' ? '#10b981' : 'inherit' }}>{m.status === 'sending' ? '🕒' : '✓'}</span>}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                                {isLocked && (
                                    <div className="empty-chat" style={{ padding: '60px 40px', background: 'rgba(239, 68, 68, 0.05)', borderRadius: '12px' }}>
                                        <h4 style={{ color: '#ef4444' }}>Privacy Protected</h4>
                                        <p>{lockMessage}</p>
                                    </div>
                                )}
                            </div>

                            <div className="chat-footer">
                                <div className="input-container">
                                    <button 
                                        className="attachment-btn" 
                                        onClick={() => fileInputRef.current?.click()}
                                        disabled={isLocked || isUploading}
                                        title="Attach File"
                                    >
                                        <AttachmentIcon />
                                    </button>
                                    <input 
                                        type="file" 
                                        ref={fileInputRef} 
                                        style={{ display: 'none' }} 
                                        onChange={handleFileSelect} 
                                    />
                                    
                                    <form onSubmit={sendMessage} style={{ flex: 1, display: 'flex', gap: '8px' }}>
                                        <input 
                                            className="chat-input" 
                                            type="text" 
                                            placeholder={isLocked ? "Chat is locked..." : isUploading ? "Uploading..." : "Type a message..."} 
                                            value={newMessage} 
                                            onChange={e => setNewMessage(e.target.value)} 
                                            disabled={isLocked || isUploading} 
                                        />
                                        <button type="submit" className="send-btn" disabled={isLocked || isUploading} title="Send Message">
                                            <SendIcon />
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                        {showMedia && <MediaPanel messages={messages} onClose={() => setShowMedia(false)} />}
                        {renderFilePreviewOverlay()}
                    </div>
                ) : (
                    <div className="empty-chat"><h3>Your Messages</h3></div>
                )}
            </div>
        </div>
    );
}

export default Messages;
