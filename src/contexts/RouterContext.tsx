import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { resolveRoute, type ResolvedRoute } from '../utils/routerLogic';

interface RouterContextValue {
  route: ResolvedRoute;
  fullPath: string;
  navigate: (to: string, options?: { replace?: boolean }) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);

function readWindowLocation(): { pathname: string; search: string } {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '' };
  }
  return {
    pathname: window.location.pathname,
    search: window.location.search,
  };
}

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [locationState, setLocationState] = useState(readWindowLocation);

  useEffect(() => {
    const handlePopState = () => {
      setLocationState(readWindowLocation());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const route = useMemo(
    () => resolveRoute(locationState.pathname, locationState.search),
    [locationState.pathname, locationState.search],
  );

  useEffect(() => {
    document.title = route.meta.title;
  }, [route.meta.title]);

  const navigate = useCallback(
    (to: string, options?: { replace?: boolean }) => {
      if (typeof window === 'undefined') return;
      const targetUrl = new URL(to, window.location.origin);
      const nextFull = `${targetUrl.pathname}${targetUrl.search}`;
      const currentFull = `${window.location.pathname}${window.location.search}`;

      if (nextFull !== currentFull) {
        if (options?.replace) {
          window.history.replaceState({}, '', nextFull);
        } else {
          window.history.pushState({}, '', nextFull);
        }
        setLocationState({
          pathname: targetUrl.pathname,
          search: targetUrl.search,
        });
      }

      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [],
  );

  const fullPath = `${locationState.pathname}${locationState.search}`;

  return (
    <RouterContext.Provider value={{ route, fullPath, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) {
    throw new Error('useRouter must be used inside RouterProvider');
  }
  return ctx;
}
