import { ArrowUpRight, Sparkles } from 'lucide-react';

export function PageHeading({ eyebrow, title, description, action }) {
  return <div className="page-heading"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function Panel({ children, className = '' }) {
  return <section className={`panel ${className}`}>{children}</section>;
}

export function SectionHeading({ title, subtitle, action }) {
  return <div className="section-heading"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

export function PrimaryButton({ children, icon: Icon = Sparkles, className = '', ...props }) {
  return <button className={`btn btn-primary ${className}`} {...props}>{children}<Icon size={16} /></button>;
}

export function SecondaryButton({ children, icon: Icon = ArrowUpRight, ...props }) {
  return <button className="btn btn-secondary" {...props}>{Icon && <Icon size={15} />}{children}</button>;
}

export function ProgressBar({ value = 0 }) {
  return <div className="progress-track"><span style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%` }} /></div>;
}

export function EmptyState({ title, description, action }) {
  return <div className="empty-state"><div className="empty-mark"><Sparkles size={20} /></div><h3>{title}</h3><p>{description}</p>{action}</div>;
}
