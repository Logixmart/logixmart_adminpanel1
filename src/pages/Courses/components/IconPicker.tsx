import type { CourseIconKey } from '../../../api/courses';
import { COURSE_ICON_OPTIONS } from '../../../config/courseIcons';
import { FIELD_LABEL_CLASS } from '../../../utils/styles';

interface IconPickerProps {
  value: CourseIconKey;
  onChange: (key: CourseIconKey) => void;
  disabled?: boolean;
}

export default function IconPicker({
  value,
  onChange,
  disabled = false,
}: IconPickerProps) {
  return (
    <div className="flex flex-col gap-2" role="group" aria-label="Course icon">
      <span className={FIELD_LABEL_CLASS}>Course Icon</span>
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
        {COURSE_ICON_OPTIONS.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            onClick={() => onChange(key)}
            disabled={disabled}
            aria-pressed={value === key}
            title={label}
            className={`cursor-pointer flex flex-col items-center justify-center gap-1 py-2.5 px-1 rounded-lg border transition-all disabled:opacity-50 ${
              value === key
                ? 'border-accent-primary/40 bg-accent-primary/10 text-accent-primary'
                : 'border-brand-border bg-brand-dark/40 text-text-muted hover:text-text-primary hover:bg-brand-hover'
            }`}
          >
            <Icon size={18} />
            <span className="text-[9px] font-semibold">{label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
