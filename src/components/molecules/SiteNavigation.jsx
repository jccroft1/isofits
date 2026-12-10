import React from 'react';
import { NavLink } from 'react-router-dom';

export default function SiteNavigation() {
  return (
    <nav aria-label="Main navigation">
      <NavLink className="site-title" to="/" end>ISO Fits!</NavLink>
      <NavLink className="help-link" to="/help">Help</NavLink>
    </nav>
  );
}
