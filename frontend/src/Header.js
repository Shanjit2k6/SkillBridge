import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import logo from './assets/skillbridge_logo.png';

function Header() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [suggestions, setSuggestions] = React.useState([]);
  const [showSuggestions, setShowSuggestions] = React.useState(false);
  const searchRef = React.useRef(null);

  const SUGGESTED_SERVICES = [
    { name: 'Web Development', icon: '🌐' },
    { name: 'Mobile App Development', icon: '📱' },
    { name: 'UI/UX Design', icon: '🎨' },
    { name: 'Python Development', icon: '🐍' },
    { name: 'React Development', icon: '⚛️' },
    { name: 'AI/ML Matching', icon: '🤖' },
    { name: 'Logo Design', icon: '✏️' },
    { name: 'Video Editing', icon: '🎬' },
    { name: 'Digital Marketing', icon: '📈' },
    { name: 'Data Science', icon: '📊' }
  ];

  React.useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    if (value.length > 0) {
      const filtered = SUGGESTED_SERVICES.filter(s => 
        s.name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  };

  const handleSearchSubmit = (query) => {
    const q = query || searchQuery;
    if (!q.trim()) return;
    
    setShowSuggestions(false);
    // Check if user is freelancer (from localStorage)
    const storedUser = localStorage.getItem('user');
    const user = storedUser ? JSON.parse(storedUser) : null;
    const isFreelancer = user?.role === 'freelancer';
    
    const path = isFreelancer ? '/browse-jobs' : '/browse-freelancers';
    navigate(`${path}?q=${encodeURIComponent(q.trim())}`);
  };

  return (
    <header className="header">
      <div className="header-bottom">
        <Link to="/" className="logo-container" style={{ textDecoration: 'none' }}>
          <img src={logo} alt="SkillBridge" className="logo-img" />
        </Link>

        <div className="search-bar-large" ref={searchRef}>
          <input 
            type="text" 
            placeholder="Search for any service..." 
            value={searchQuery}
            onChange={handleSearchChange}
            onKeyPress={(e) => e.key === 'Enter' && handleSearchSubmit()}
          />
          <span 
            style={{ color: '#94a3b8', fontSize: '18px', cursor: 'pointer' }}
            onClick={() => handleSearchSubmit()}
          >🔍</span>
          
          {showSuggestions && (
            <div className="search-suggestions-dropdown">
              {suggestions.length > 0 ? (
                suggestions.map((suggestion, index) => (
                  <div 
                    key={index} 
                    className="suggestion-item"
                    onClick={() => handleSearchSubmit(suggestion.name)}
                  >
                    <span className="suggestion-icon">{suggestion.icon}</span>
                    <span className="suggestion-text">{suggestion.name}</span>
                  </div>
                ))
              ) : (
                <div className="no-results-item">
                  Results not found
                </div>
              )}
            </div>
          )}
        </div>

        <div className="auth-actions">
          <Link to="/login" className="login-link">Login</Link>
          <Link to="/register" style={{ textDecoration: 'none' }}>
            <button className="btn-join">Join Now</button>
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
