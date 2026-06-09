import { useEffect, useRef, useState } from "react";

export function useAnimatedDisclosure(durationMs = 220) {
  const [isMounted, setIsMounted] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const closeTimer = useRef<number | null>(null);

  function open() {
    if (closeTimer.current) window.clearTimeout(closeTimer.current);
    setIsClosing(false);
    setIsMounted(true);
  }

  function close() {
    setIsClosing(true);
    closeTimer.current = window.setTimeout(() => {
      setIsMounted(false);
      setIsClosing(false);
    }, durationMs);
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current) window.clearTimeout(closeTimer.current);
    };
  }, []);

  return { isMounted, isClosing, open, close };
}
