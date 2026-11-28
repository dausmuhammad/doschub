export function PageHeader({ eyebrow, title, description, children }) {
  return <div className="page-header"><div>{eyebrow ? <p className="eyebrow">{eyebrow}</p> : null}<h1 id="page-title">{title}</h1>{description ? <p className="page-description">{description}</p> : null}</div>{children}</div>;
}
