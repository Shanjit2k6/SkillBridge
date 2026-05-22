import React from 'react';
import ThemeToggle from './ThemeToggle';
import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Header from './Header';
import Hero from './Hero';
import TrustSection from './TrustSection';
import Categories from './Categories';
import StatsSection from './StatsSection';
import Features from './Features';
import HowItWorks from './HowItWorks';
import Testimonials from './Testimonials';
import FinalCTA from './FinalCTA';
import Footer from './Footer';
import Login from './Login';
import Register from './Register';
import Profile from './Profile';
import Dashboard from './Dashboard';
import BrowseJobs from './BrowseJobs';
import CreateGig from './CreateGig';
import Payment from './Payment';
import PostJob from './PostJob';
import BrowseFreelancers from './BrowseFreelancers';
import OAuthCallback from './OAuthCallback';
import AdminLogin from './AdminLogin';
import AdminDashboard from './AdminDashboard';
import AIChatbot from './AIChatbot';
import MyGigs from './MyGigs';
import EditGig from './EditGig';
import BrowseGigs from './BrowseGigs';

function LandingPage() {
  return (
    <div className="landing-page">
      <Header />
      <Hero />
      <TrustSection />
      <Categories />
      <StatsSection />
      <Features />
      <HowItWorks />
      <Testimonials />
      <FinalCTA />
      <Footer />
    </div>
  );
}

function App() {
  return (
    <Router>
      <ThemeToggle />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/:id" element={<Profile />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/browse-jobs" element={<BrowseJobs />} />
        <Route path="/create-gig" element={<CreateGig />} />
        <Route path="/payment" element={<Payment />} />
        <Route path="/post-job" element={<PostJob />} />
        <Route path="/browse-freelancers" element={<BrowseFreelancers />} />
        <Route path="/oauth-callback" element={<OAuthCallback />} />
        <Route path="/admin" element={<AdminLogin />} />
        <Route path="/admin-dashboard" element={<AdminDashboard />} />
        <Route path="/my-gigs" element={<MyGigs />} />
        <Route path="/edit-gig/:id" element={<EditGig />} />
        <Route path="/browse-gigs" element={<BrowseGigs />} />
      </Routes>
      <AIChatbot />
    </Router>
  );
}

export default App;
