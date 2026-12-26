'use client';

// The Figma "Toggle" switch (30 × 18px), used across the Settings pages
export function Toggle({
  checked,
  disabled,
  label,
  title,
  onClick,
}: {
  checked: boolean;
  disabled?: boolean;
  label: string;
  title?: string;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      title={title}
      disabled={disabled}
      onClick={onClick}
      className={`relative h-[18.235px] w-[30px] shrink-0 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        // Off in dark mode is a dark track, so the white knob stays visible (stone is near-white
        // there in high contrast) and off still looks different from on
        checked ? 'bg-slate' : 'bg-stone dark:bg-ink'
      }`}
    >
      <span
        className={`absolute top-[1.18px] size-[15.88px] rounded-full bg-white shadow-[0_1.76px_4.7px_rgba(0,0,0,0.15)] transition-[left] ${
          checked ? 'left-[12.94px]' : 'left-[1.18px]'
        }`}
      />
    </button>
  );
}
