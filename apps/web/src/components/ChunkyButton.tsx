import React from 'react';

/**
 * The design's buttons, matching the mobile app: gold for the main action, purple for the rest, and
 * square purple icon buttons. Depth is a solid lip (no blur); pressing sinks the button onto it.
 */
const VARIANTS = {
  go: 'h-[60px] px-5 rounded-card bg-ttt-go text-ttt-ink font-display font-bold text-[22px] shadow-lip-go active:shadow-lip-go-pressed',
  primary: 'h-[52px] px-5 rounded-button bg-ttt-button text-ttt-on-ground font-display font-semibold text-[19px] shadow-lip-button active:shadow-lip-button-pressed',
  icon: 'h-12 w-12 rounded-icon-button bg-ttt-button text-ttt-on-ground shadow-lip-button active:shadow-lip-button-pressed',
} as const;

export type ChunkyButtonVariant = keyof typeof VARIANTS;

type ChunkyButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ChunkyButtonVariant;
};

export const ChunkyButton = React.forwardRef<HTMLButtonElement, ChunkyButtonProps>(
  ({ variant = 'primary', className = '', type = 'button', ...rest }, ref) => (
    <button
      ref={ref}
      type={type}
      className={`inline-flex items-center justify-center ${VARIANTS[variant]} active:translate-y-1 transition-[transform,box-shadow] duration-75 focus:outline-none focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-white ${className}`}
      {...rest}
    />
  )
);
ChunkyButton.displayName = 'ChunkyButton';

/** Stroke icons from the design (24×24). Decorative: the button carries the name. */
export const HelpIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 1-1 1.7" />
    <path d="M12 17h.01" />
  </svg>
);

export const HomeIcon = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 11l9-7 9 7" />
    <path d="M5 10v10h14V10" />
  </svg>
);
