interface DetailRowProps {
  label: string;
  value: string;
  href?: string;
}

export function DetailRow({ label, value, href }: DetailRowProps) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
        {label}
      </span>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="text-xs text-accent-primary hover:underline break-all"
        >
          {value}
        </a>
      ) : (
        <span className="text-xs text-text-primary break-all">{value}</span>
      )}
    </div>
  );
}

export default DetailRow;
