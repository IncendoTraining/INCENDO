import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';

const STORAGE_KEY = 'incendo-scroll-positions';
const RESTORE_TIMEOUT_MS = 4000;

function readPositions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}');
  } catch {
    return {};
  }
}

export function ScrollManager() {
  const location = useLocation();
  const navType = useNavigationType();
  const positions = useRef<Record<string, number>>(readPositions());
  const currentKey = useRef(location.key);
  const restoring = useRef(false);
  const lastPath = useRef(location.pathname);

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';
    let frame = 0;
    const onScroll = () => {
      if (restoring.current || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        positions.current[currentKey.current] = window.scrollY;
        sessionStorage.setItem(STORAGE_KEY, JSON.stringify(positions.current));
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useLayoutEffect(() => {
    const prevKey = currentKey.current;
    currentKey.current = location.key;
    const samePage = lastPath.current === location.pathname;
    lastPath.current = location.pathname;

    // Same page with only the query changed (e.g. switching tabs): stay where the user is.
    if (navType === 'REPLACE' && samePage) {
      positions.current[location.key] = positions.current[prevKey] ?? window.scrollY;
      return;
    }

    const target = navType === 'POP' ? positions.current[location.key] : undefined;
    if (target === undefined || target <= 0) {
      restoring.current = false;
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      return;
    }

    // Pages load their data after mounting, so keep retrying until the page is tall enough.
    restoring.current = true;
    const started = performance.now();
    let frame = 0;
    const stop = () => {
      restoring.current = false;
      cancelAnimationFrame(frame);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
    const attempt = () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: target, left: 0, behavior: 'instant' as ScrollBehavior });
      if ((maxScroll >= target && Math.abs(window.scrollY - target) < 2) || performance.now() - started > RESTORE_TIMEOUT_MS) {
        positions.current[location.key] = window.scrollY;
        stop();
        return;
      }
      frame = requestAnimationFrame(attempt);
    };
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('keydown', stop);
    attempt();
    return stop;
  }, [location.key, location.pathname, navType]);

  return null;
}
