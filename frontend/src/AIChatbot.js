import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import './AIChatbot.css';

const SYSTEM_KNOWLEDGE = {
    "post_job": "To **post a job**, go to your Client Dashboard and click the **'+ Post New'** button. You'll need:\n- A clear title\n- Detailed description\n- Budget in LKR\n- Required skills list",
    "assign_job": "To **assign a job**:\n1. Go to **'My Jobs'**\n2. Click **'View Proposals'** on the job\n3. Review the freelancer's **AI Match Score**\n4. Click **'Accept'** to hire them!",
    "create_gig": "Freelancers can create services by clicking **'Create Gig'** in the sidebar. This makes you visible in the **'AI Freelancer Picks'** for clients.",
    "verification": "Our **Verification System** uses AI to validate your expertise. Upload your certificates in the **'Certificates'** tab. Once verified, you get a **shield badge** 🛡️, increasing your trust score by 40%.",
    "ai_matching": "The **AI Matching Engine** analyzes millions of data points, including your skills, experience, and past performance, to predict project success probability.",
    "payments": "SkillBridge uses a **standardized payment architecture**. Payments are held securely and released only when the project is successfully completed and approved.",
    "messages": "Use the **'Messages'** tab for real-time communication. Our system automatically logs project-related discussions for dispute resolution.",
    "profile": "A complete profile increases your visibility! Add a professional avatar and list your tech stack to improve your **Skill Mastery** analytics.",
    "dashboard": "Your **Mission Control** provides:\n- Real-time earnings\n- AI Career Forecasts\n- Market Demand Radar\n- Profile Strength Gauge",
    "fraud": "Our **AI Fraud Detection** engine (FraudStatusView) monitors suspicious patterns. If a profile is flagged, it undergoing manual review to protect the community.",
    "multilingual": "SkillBridge is **Multilingual Ready**! You can interact with the platform in English, and we are rolling out Sinhala and Tamil support for global accessibility.",
    "analytics": "Check your **Skill Velocity** in the dashboard. It tracks how fast you're acquiring new skills compared to the global market trend.",
    "general": "I am the **SkillBridge AI Expert**! ✨ I can help you with:\n- Job Posting & Hiring\n- Gig Creation\n- AI Verification\n- Payments & Security\n\nWhat would you like to know about our system?"
};

const KEYWORDS = {
    "assign": "assign_job", "hire": "assign_job", "accept": "assign_job",
    "post": "post_job", "job": "post_job", "requirement": "post_job",
    "gig": "create_gig", "service": "create_gig", "sell": "create_gig",
    "verify": "verification", "certificate": "verification", "badge": "verification", "shield": "verification",
    "match": "ai_matching", "score": "ai_matching", "probability": "ai_matching",
    "pay": "payments", "money": "payments", "secure": "payments", "lkr": "payments",
    "message": "messages", "chat": "messages", "talk": "messages",
    "profile": "profile", "avatar": "profile", "image": "profile",
    "dash": "dashboard", "overview": "dashboard", "mission": "dashboard",
    "fraud": "fraud", "fake": "fraud", "security": "fraud", "secure": "fraud", "flag": "fraud",
    "language": "multilingual", "english": "multilingual", "sinhala": "multilingual", "tamil": "multilingual",
    "analytic": "analytics", "velocity": "analytics", "trend": "analytics", "forecast": "analytics",
    "help": "general", "expert": "general", "how to": "general"
};

const PAGE_ADVICE = {
    "/dashboard": "You're on the **Dashboard**. Here you can see your AI Forecasts, total earnings, and skill mastery progress. Try asking about 'forecasts' or 'earnings'!",
    "/post-job": "You're at the **Job Creation** form. Make sure to specify clear skills to get the best AI match scores!",
    "/browse-jobs": "Browsing jobs? Look for the **'Match Score'** badge to see which projects best fit your profile velocity.",
    "/create-gig": "Creating a gig is the best way to get matched! Highlight your top 3 skills for maximum visibility.",
    "/profile": "Keep your profile updated! AI-verified certificates can boost your ranking by up to 25%.",
    "/messages": "This is your secure communication hub. All chats here are protected and used for AI coordination."
};

const AIChatbot = () => {
    const location = useLocation();
    
    const [isOpen, setIsOpen] = useState(false);
    const [isMinimized, setIsMinimized] = useState(false);
    const [messages, setMessages] = useState([
        { id: 1, text: "Hello! I'm your **SkillBridge AI Expert**. ✨ I've optimized my logic to help you master the platform. Ask me anything about our system!", isBot: true }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [isTyping, setIsTyping] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if (!isMinimized) scrollToBottom();
    }, [messages, isTyping, isMinimized]);

    const renderText = (text) => {
        // Simple markdown-like renderer (Bold and Lists)
        return text.split('\n').map((line, i) => {
            let processedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            if (line.trim().startsWith('- ')) {
                return <li key={i} dangerouslySetInnerHTML={{ __html: processedLine.substring(2) }} />;
            }
            return <p key={i} dangerouslySetInnerHTML={{ __html: processedLine }} style={{ margin: '4px 0' }} />;
        });
    };

    const handleSend = () => {
        if (!inputValue.trim()) return;

        const userMsg = inputValue.trim();
        setMessages(prev => [...prev, { id: Date.now(), text: userMsg, isBot: false }]);
        setInputValue('');
        setIsTyping(true);

        setTimeout(() => {
            const response = processMessage(userMsg);
            setMessages(prev => [...prev, { id: Date.now() + 1, text: response, isBot: true }]);
            setIsTyping(false);
        }, 1000);
    };

    const processMessage = (msg) => {
        const lowerMsg = msg.toLowerCase();
        
        // 1. Check for page-specific questions
        if (lowerMsg.includes("where am i") || lowerMsg.includes("this page") || lowerMsg.includes("what can i do here")) {
            return PAGE_ADVICE[location.pathname] || "You're exploring SkillBridge! This page is part of your future-ready workspace. Ask me about posting jobs or earning LKR!";
        }

        // 2. Search for system keywords
        const foundKeyword = Object.keys(KEYWORDS).find(key => lowerMsg.includes(key));
        if (foundKeyword) {
            return SYSTEM_KNOWLEDGE[KEYWORDS[foundKeyword]];
        }

        // 3. Fallback for non-system questions
        if (!lowerMsg.includes("skillbridge") && !lowerMsg.includes("system") && !lowerMsg.includes("how") && !lowerMsg.includes("what")) {
            return "I am specifically designed to act as your **SkillBridge System Expert**. 🤖 For security and focus, I only answer platform-related questions. Try asking about **'AI Matching'** or **'Verified Badges'**!";
        }

        return "I'm here to help you master SkillBridge! I can explain how to **post jobs**, **hire talent**, or **monitor fraud**. What specific part of the system interests you?";
    };

    const handleQuickAction = (action) => {
        setInputValue(action);
    };

    const clearChat = () => {
        setMessages([{ id: 1, text: "Conversation cleared. ✨ I'm ready for your next SkillBridge system inquiry!", isBot: true }]);
    };

    // Completely disable chatbot UI on admin portal (checked after hooks)
    if (location.pathname.startsWith('/admin')) {
        return null;
    }

    return (
        <div className={`ai-chatbot-container ${isOpen ? 'active' : ''}`}>
            {isOpen && (
                <div className={`ai-chatbot-window ${isMinimized ? 'minimized' : ''}`}>
                    <div className="ai-chatbot-header">
                        <div className="ai-chatbot-header-left">
                            <div className="bot-avatar">✨</div>
                            <div className="ai-chatbot-header-text">
                                <h4>SkillBridge AI</h4>
                                <p>System Expert</p>
                            </div>
                        </div>
                        <div className="ai-chatbot-controls">
                            <button className="chatbot-control-btn" onClick={() => setIsMinimized(!isMinimized)} title="Minimize">
                                {isMinimized ? '□' : '_'}
                            </button>
                            <button className="chatbot-control-btn" onClick={clearChat} title="Clear Chat">
                                ⟳
                            </button>
                            <button className="chatbot-control-btn" onClick={() => setIsOpen(false)} title="Close">
                                ✕
                            </button>
                        </div>
                    </div>

                    {!isMinimized && (
                        <>
                            <div className="ai-chatbot-messages">
                                <div className="page-context-badge">
                                    Current Area: {location.pathname === '/' ? 'Home' : location.pathname.substring(1).charAt(0).toUpperCase() + location.pathname.substring(2)}
                                </div>
                                {messages.map((msg) => (
                                    <div key={msg.id} className={`ai-message-wrapper ${msg.isBot ? 'bot' : 'user'}`}>
                                        <div className={`msg-avatar ${msg.isBot ? 'bot' : 'user'}`}>
                                            {msg.isBot ? '✨' : '👤'}
                                        </div>
                                        <div className={`ai-message ${msg.isBot ? 'bot' : 'user'}`}>
                                            {msg.isBot ? renderText(msg.text) : msg.text}
                                        </div>
                                    </div>
                                ))}
                                {isTyping && (
                                    <div className="typing-indicator-wrapper">
                                        <div className="msg-avatar bot">✨</div>
                                        <div className="typing-indicator">
                                            <div className="typing-dot"></div>
                                            <div className="typing-dot"></div>
                                            <div className="typing-dot"></div>
                                        </div>
                                    </div>
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <div className="ai-chatbot-input-area">
                                {messages.length < 5 && (
                                    <div className="quick-actions">
                                        <button className="quick-action-btn" onClick={() => handleQuickAction("What can I do on this page?")}>Where am I?</button>
                                        <button className="quick-action-btn" onClick={() => handleQuickAction("Tell me about verified badges")}>Verification Badge</button>
                                        <button className="quick-action-btn" onClick={() => handleQuickAction("How do I hire someone?")}>How to Hire?</button>
                                    </div>
                                )}
                                <div className="ai-chatbot-input-wrapper">
                                    <input 
                                        type="text" 
                                        placeholder="Ask about the platform..." 
                                        value={inputValue}
                                        onChange={(e) => setInputValue(e.target.value)}
                                        onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                        disabled={isTyping}
                                    />
                                    <button 
                                        className="ai-send-btn" 
                                        onClick={handleSend}
                                        disabled={isTyping || !inputValue.trim()}
                                    >
                                        <span>✈️</span>
                                    </button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            )}

            {!isOpen && (
                <button className="ai-chatbot-button" onClick={() => setIsOpen(true)}>
                    <span className="sparkles">✨</span>
                </button>
            )}
        </div>
    );
};

export default AIChatbot;
