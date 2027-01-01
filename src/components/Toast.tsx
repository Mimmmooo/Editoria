import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

interface ToastProps {
  className: string;
  role: "status" | "alert";
  /** How long it shows; it stays while the pointer or the keyboard is on it. */
  ms: number;
  onTimeout: () => void;
  children: ReactNode;
}

/** A note at the top of the window that goes away by itself after a while. */
export default function Toast({ className, role, ms, onTimeout, children }: ToastProps) {
  const [held, setHeld] = useState(false);
  const timeout = useRef(onTimeout);
  useEffect(() => {
    timeout.current = onTimeout;
  }, [onTimeout]);
  useEffect(() => {
    if (held) return;
    const timer = window.setTimeout(() => timeout.current(), ms);
    return () => window.clearTimeout(timer);
  }, [held, ms]);
  return (
    <div
      className={className}
      role={role}
      onPointerEnter={() => setHeld(true)}
      onPointerLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={() => setHeld(false)}
    >
      {children}
    </div>
  );
}
