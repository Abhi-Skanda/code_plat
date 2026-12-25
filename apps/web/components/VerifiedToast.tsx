'use client';
import { useEffect, useState } from 'react';

export function VerifiedToast() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    window.history.replaceState(null, '', '/'); // so refresh won't repeat it
    const timer = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div
      role="status"
      className="fixed top-4 right-4 z-50 rounded-md bg-green-50 px-4 py-3 text-sm text-green-700 shadow-lg"
    >
      Email verified! Please Sign in
    </div>
  );
}
