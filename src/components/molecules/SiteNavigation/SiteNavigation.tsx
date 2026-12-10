import './SiteNavigation.css';
import React from 'react';
import { NavLink } from 'react-router-dom';
import ThemeToggle from '../../atoms/ThemeToggle/ThemeToggle';

export default function SiteNavigation() {
  return (
    <nav aria-label="Main navigation">
      <NavLink className="site-title" to="/" end>
        <span className="brand-mark" aria-hidden="true">
          <i /><i />
        </span>iso<span className="brand-light">fits</span>
        <span className="brand-period">.</span>
      </NavLink>
      <div className="nav-links">
        <NavLink className="help-link" to="/help">Help</NavLink>
        <ThemeToggle />
      </div>
    </nav>
  );
}
