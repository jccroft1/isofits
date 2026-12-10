import './App.css';
import React from 'react';
import { Route, Routes } from 'react-router-dom';
import SkipLink from '../components/atoms/SkipLink/SkipLink';
import SiteHeader from '../components/organisms/SiteHeader/SiteHeader';
import Home from '../components/pages/Home/Home';
import Help from '../components/pages/Help/Help';
import useRouteEffects from '../hooks/useRouteEffects';

export default function App() {
  useRouteEffects();

  return (
    <>
      <SkipLink targetId="main-content" />
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/help" element={<Help />} />
        </Routes>
      </main>
    </>
  );
}
