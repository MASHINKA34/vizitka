interface SectionHeadingProps {
  number: string;
  label: string;
  title: string;
  titleId: string;
  description?: string;
}

export function SectionHeading({
  number,
  label,
  title,
  titleId,
  description,
}: SectionHeadingProps) {
  return (
    <div className="section-heading">
      <p className="eyebrow">
        <span className="section-number">{number}</span> {label}
      </p>
      <div className="section-heading-content">
        <h2 id={titleId}>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}
