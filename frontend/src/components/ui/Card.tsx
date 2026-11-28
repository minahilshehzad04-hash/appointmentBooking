import type { ReactNode, MouseEventHandler } from "react";

interface CardProps {
  children: ReactNode;
  title?: string;
  description?: string;
  className?: string;
  interactive?: boolean;
  onClick?: MouseEventHandler<HTMLButtonElement>;
}

export default function Card({
  children,
  title,
  description,
  className = "",
  interactive = false,
  onClick,
}: CardProps) {
  const classes = `rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_4px_16px_-8px_rgba(15,23,42,0.16)] transition-all duration-200 hover:border-teal-100 hover:shadow-[0_12px_24px_-12px_rgba(15,23,42,0.24)] ${className}`;

  const content = (
    <>
      {(title || description) && (
        <div className="mb-4">
          {title && (
            <h2 className="text-lg font-bold text-slate-800">{title}</h2>
          )}
          {description && (
            <p className="mt-1 text-sm text-slate-500">{description}</p>
          )}
        </div>
      )}
      {children}
    </>
  );

  if (interactive) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-100 ${classes}`}
      >
        {content}
      </button>
    );
  }

  return (
    <section className={classes}>{content}</section>
  );
}
