import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, User } from 'lucide-react';
import '../styles/Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleLogin = (e) => {
    if (e) e.preventDefault();
    // Mock login logic
    if (email && password) {
      navigate('/dashboard');
    } else {
      // For demo purposes, let any click go through if they just want to see the dashboard
      navigate('/dashboard');
    }
  };

  return (
    <div className="login-void">
      {/* Neural Network Mesh */}
      <div className="neural-mesh"></div>

      {/* Main 3D Container */}
      <div className="login-3d-container">
        
        {/* Anti-gravity Glass Pane */}
        <div className="anti-gravity-pane">
          {/* Left Side: 3D Medical Plus */}
          <div className="medical-plus-section">
            <div className="medical-plus"></div>
          </div>

          {/* Center: Login Form */}
          <div className="login-form-container">
            <h1 className="login-title">LifeLink</h1>
            <p className="login-subtitle">Emergency Response Platform</p>
            
            <form onSubmit={handleLogin}>
              <input 
                type="text" 
                className="glass-slat" 
                placeholder="Medical ID"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <input 
                type="password" 
                className="glass-slat" 
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              {/* Hidden submit to handle enter key */}
              <button type="submit" style={{ display: 'none' }}></button>
            </form>
          </div>
        </div>

        {/* Right Side: Orbital Buttons */}
        <div className="orbital-buttons-section">
          <button className="orbital-btn blue-glow" onClick={handleLogin}>
            <Shield className="orbital-icon" />
            Verified Professional
          </button>
          <button className="orbital-btn white-glow" onClick={handleLogin}>
            <User className="orbital-icon" />
            General Responder
          </button>
        </div>

      </div>
    </div>
  );
};

export default Login;
