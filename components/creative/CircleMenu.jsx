'use client';

// After "Circle Menu" by @samitkapoor (21st.dev): same sizes, timing and moves, in CSS instead of framer-motion.
// Added: it sits in the corner and glides in to open, labels always show, Escape and outside clicks close it.
import { useEffect, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import './CircleMenu.css';

const RADIUS = 125;
const CLOSE_STAGGER = 0.07;

const pointOnCircle = (i, n) => {
  const theta = (2 * Math.PI * i) / n - Math.PI / 2;
  return { '--x': `${(RADIUS * Math.cos(theta)).toFixed(1)}px`, '--y': `${(RADIUS * Math.sin(theta)).toFixed(1)}px`, '--i': i };
};

/** items: [{ label, icon, href, current }] */
const CircleMenu = ({ items }) => {
  const [phase, setPhase] = useState('closed'); // closed, open, closing
  const root = useRef(null);
  const trigger = useRef(null);
  const open = phase === 'open';
  const spin = CLOSE_STAGGER * (items.length + 2);

  useEffect(() => {
    if (phase === 'closing') {
      const timer = setTimeout(() => setPhase('closed'), spin * 1000);
      return () => clearTimeout(timer);
    }
    if (phase !== 'open') return;
    const key = e => {
      if (e.key !== 'Escape') return;
      setPhase('closing');
      trigger.current?.focus();
    };
    const outside = e => {
      if (!root.current?.contains(e.target)) setPhase('closing');
    };
    document.addEventListener('keydown', key);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', key);
      document.removeEventListener('pointerdown', outside);
    };
  }, [phase, spin]);

  return (
    <nav ref={root} className={`circle-menu is-${phase}`} aria-label="Main" style={{ '--spin': `${spin}s` }}>
      <button
        ref={trigger}
        type="button"
        className="circle-menu__trigger"
        aria-expanded={open}
        aria-label={open ? 'Close menu' : 'Open menu'}
        onClick={() => setPhase(open ? 'closing' : 'open')}
      >
        <Menu size={20} />
        <X size={20} />
      </button>
      <ul className="circle-menu__ring">
        {items.map((item, i) => (
          <li key={item.href} style={pointOnCircle(i, items.length)}>
            <a href={item.href} aria-current={item.current ? 'true' : undefined} onClick={() => setPhase('closing')}>
              {item.icon}
              <span>{item.label}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
};

export default CircleMenu;
