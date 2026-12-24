import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';

export const Container = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-6xl px-5 py-20 sm:px-8 ${className}`}>{children}</div>
);

export const Heading = ({ kicker, title, children }: { kicker: string; title: ReactNode; children?: ReactNode }) => (
  <header className="reveal mb-8 md:mb-10">
    <p className="mb-2 text-xs font-bold tracking-[0.3em] text-lime uppercase">{kicker}</p>
    <h2 className="text-3xl leading-tight font-extrabold md:text-5xl">{title}</h2>
    {children && <p className="mt-3 max-w-2xl text-sm leading-relaxed text-mute md:text-base">{children}</p>}
  </header>
);

export const Chip = ({ active, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { active?: boolean }) => (
  <button
    type="button"
    aria-pressed={active}
    className={`rounded-full border px-4 py-2 text-xs font-bold transition-colors disabled:opacity-40 ${
      active ? 'border-lime bg-lime text-ink' : 'border-line text-mute hover:border-lime hover:text-lime'
    } ${className}`}
    {...props}
  />
);

export const LinkButton = ({ primary, className = '', ...props }: AnchorHTMLAttributes<HTMLAnchorElement> & { primary?: boolean }) => (
  <a
    target={props.href?.startsWith('http') ? '_blank' : undefined}
    rel="noreferrer"
    className={`inline-block rounded-full border px-6 py-3 text-sm font-bold transition-transform hover:-translate-y-0.5 ${
      primary ? 'border-lime bg-lime text-ink' : 'border-line hover:border-lime hover:text-lime'
    } ${className}`}
    {...props}
  />
);
