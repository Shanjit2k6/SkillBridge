import React from 'react';
import { useNavigate } from 'react-router-dom';
import webDevVideo from './assets/custom_video.mp4';
import mlVideo from './assets/ml_video.mp4';
import graphicVideo from './assets/graphic_video.mp4';
import marketingVideo from './assets/marketing_video.mp4';

function Categories() {
  const navigate = useNavigate();
  const categories = [
    { name: "Web Development", className: "cat-web", hoverVideo: webDevVideo },
    { name: "AI & Machine Learning", className: "cat-ai", hoverVideo: mlVideo },
    { name: "Graphic Design", className: "cat-graphic", hoverVideo: graphicVideo },
    { name: "Digital Marketing", className: "cat-marketing", hoverVideo: marketingVideo },
  ];

  const handleCategoryClick = () => {
    const storedUser = localStorage.getItem('user');
    if (storedUser && storedUser !== 'undefined') {
      try {
        const user = JSON.parse(storedUser);
        if (user.role === 'freelancer' || user.role === 'client') {
          navigate('/dashboard');
        } else {
          // If admin or other role, redirect to login
          navigate('/login');
        }
      } catch (e) {
        navigate('/login');
      }
    } else {
      navigate('/login');
    }
  };

  return (
    <section className="categories">
      <h3 className="section-title">Popular Categories</h3>
      <p className="section-subtitle">Explore top services and skills</p>

      <div className="category-list">
        {categories.map((category, index) => (
          <div 
            key={index} 
            className={`category-card ${category.className}`}
            onClick={handleCategoryClick}
            style={{ cursor: 'pointer' }}
          >
            {category.hoverVideo && (
              <video
                className="card-hover-video"
                src={category.hoverVideo}
                autoPlay
                loop
                muted
                playsInline
              />
            )}
            <h4 style={{ zIndex: 2, position: 'relative' }}>{category.name}</h4>
          </div>
        ))}
      </div>
    </section>
  );
}

export default Categories;
