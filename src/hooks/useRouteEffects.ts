import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export default function useRouteEffects() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = 'ISO Fits';
  }, [pathname]);
}
