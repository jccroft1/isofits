import './SiteHeader.css';
import React from 'react';
import SiteNavigation from '../../molecules/SiteNavigation/SiteNavigation';

export default function SiteHeader() {
  return (
    <header className="site-header">
      <SiteNavigation />
    </header>
  );
}
