'use client';

import { HugeiconsIcon } from '@hugeicons/react';
import { Github01Icon, Linkedin01Icon, Mail01Icon } from '@hugeicons/core-free-icons';
import ReflectiveCard from './ReflectiveCard';

// Rose gold: dark print on pink metal.
const roseGold = {
  '--rc-base': '#dca191',
  '--rc-ink': '#2e0f0c',
  '--rc-muted': '#4d231d',
  '--rc-tile': 'linear-gradient(180deg, #f6d3c8 0%, #e9b8aa 100%)',
  '--rc-tile-edge': 'rgba(77, 35, 29, 0.18)',
  '--rc-tile-highlight': 'rgba(255, 255, 255, 0.7)',
  '--rc-tile-shadow': '0 4px 10px -4px rgba(77, 35, 29, 0.45)',
  '--rc-rim': 'rgba(77, 35, 29, 0.22)',
  '--rc-rim-highlight': 'rgba(255, 255, 255, 0.75)'
};

/** The metal contact card on the tray, held up. ReflectiveCard draws the metal; this is what is printed on it. */
export default function ContactCard({ name, role, status, email, linkedin, github }) {
  return (
    <ReflectiveCard width="100%" height="100%" theme="light" tint="#e6a592" statusColor="#17663a" style={roseGold} radius={22} roughness={0.28} warp={0.5} glare={0.8} tiltStrength={4} intro={false}>
      <div className="reflective-card__header">
        <span className="reflective-card__badge">
          <HugeiconsIcon icon={Mail01Icon} size={16} strokeWidth={1.8} />
          Contact
        </span>
        {status && (
          <span className="reflective-card__status">
            <span className="reflective-card__dot" />
            {status}
          </span>
        )}
      </div>
      <div className="reflective-card__identity">
        <h3 className="reflective-card__name">{name}</h3>
        <p className="reflective-card__role">{role}</p>
      </div>
      <div className="reflective-card__footer">
        <a className="reflective-card__id contact-card__email" href={`mailto:${email}`}>
          <span className="reflective-card__label">Email</span>
          <span className="reflective-card__value">{email}</span>
        </a>
        <span className="contact-card__links">
          <a className="reflective-card__tile" href={linkedin} target="_blank" rel="noopener" aria-label="LinkedIn" title="LinkedIn">
            <HugeiconsIcon icon={Linkedin01Icon} size={22} strokeWidth={1.6} />
          </a>
          <a className="reflective-card__tile" href={github} target="_blank" rel="noopener" aria-label="GitHub" title="GitHub">
            <HugeiconsIcon icon={Github01Icon} size={22} strokeWidth={1.6} />
          </a>
        </span>
      </div>
    </ReflectiveCard>
  );
}
