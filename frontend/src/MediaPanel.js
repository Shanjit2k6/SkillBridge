import React, { useState } from 'react';
import { API_BASE_URL } from './api';

function MediaPanel({ messages, onClose }) {
    const [activeTab, setActiveTab] = useState('Links');
    
    // Extract links and files
    const urlRegex = /(https?:\/\/[^\s]+)/g;
    const links = [];
    const mediaItems = [];
    
    const staticBase = API_BASE_URL.replace('/api', '');

    messages.forEach(m => {
        // Extract links from text
        if (m.content) {
            const matches = m.content.match(urlRegex);
            if (matches) {
                matches.forEach(url => {
                    links.push({
                        url,
                        sender: m.sender_id,
                        time: m.created_at
                    });
                });
            }
        }

        // Extract uploaded attachments
        if (m.attachment_url) {
            mediaItems.push({
                url: `${staticBase}${m.attachment_url}`,
                name: m.attachment_url.split('/').pop().substring(14),
                type: m.file_type,
                time: m.created_at
            });
        }
    });

    const renderContent = () => {
        if (activeTab === 'Links') {
            return links.length > 0 ? (
                <div className="links-list">
                    {links.map((link, idx) => (
                        <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="shared-link-item">
                            <div className="link-icon">🔗</div>
                            <div className="link-details">
                                <div className="link-url">{link.url}</div>
                                <div className="link-meta">{new Date(link.time).toLocaleDateString()}</div>
                            </div>
                        </a>
                    ))}
                </div>
            ) : (
                <div className="empty-media">
                    <div className="icon">🔗</div>
                    <p>No links shared yet.</p>
                </div>
            );
        }

        return mediaItems.length > 0 ? (
            <div className="links-list">
                {mediaItems.map((item, idx) => (
                    <a key={idx} href={item.url} target="_blank" rel="noopener noreferrer" className="shared-link-item">
                        <div className="link-icon">{item.type?.startsWith('image/') ? '🖼️' : '📄'}</div>
                        <div className="link-details">
                            <div className="link-url">{item.name}</div>
                            <div className="link-meta">{new Date(item.time).toLocaleDateString()} • {item.type?.split('/')[1]?.toUpperCase()}</div>
                        </div>
                    </a>
                ))}
            </div>
        ) : (
            <div className="empty-media">
                <div className="icon">📁</div>
                <p>No media or documents shared yet.</p>
            </div>
        );
    };

    return (
        <div className="media-panel">
            <div className="media-panel-header">
                <h4>Shared Assets</h4>
                <button onClick={onClose} className="close-panel-btn">✕</button>
            </div>
            
            <div className="media-panel-tabs">
                <div className={`media-tab ${activeTab === 'Links' ? 'active' : ''}`} onClick={() => setActiveTab('Links')}>Links</div>
                <div className={`media-tab ${activeTab === 'Media' ? 'active' : ''}`} onClick={() => setActiveTab('Media')}>Media & Docs</div>
            </div>

            <div className="media-panel-content">
                {renderContent()}
            </div>
        </div>
    );
}

export default MediaPanel;
