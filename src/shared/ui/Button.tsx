'use client';

import type { ButtonHTMLAttributes, ReactNode } from 'react';
import './ui.css';

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: ReactNode;
};

export function Button({
  variant = 'secondary',
  icon,
  children,
  className = '',
  ...rest
}: Props) {
  return (
    <button className={`ui-btn ui-btn-${variant} ${className}`.trim()} {...rest}>
      {icon}
      {children}
    </button>
  );
}
