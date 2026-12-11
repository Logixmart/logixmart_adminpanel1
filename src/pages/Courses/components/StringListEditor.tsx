import { useId } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { FIELD_INPUT_CLASS, FIELD_LABEL_CLASS } from '../../../utils/styles';

interface StringListEditorProps {
  label: string;
  items: string[];
  onChange: (items: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  disabled?: boolean;
}

export default function StringListEditor({
  label,
  items,
  onChange,
  placeholder,
  addLabel = 'Add item',
  disabled = false,
}: StringListEditorProps) {
  const id = useId();

  const updateItem = (index: number, value: string) => {
    onChange(items.map((item, itemIndex) => (itemIndex === index ? value : item)));
  };

  const removeItem = (index: number) => {
    onChange(items.filter((_, itemIndex) => itemIndex !== index));
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <label className={FIELD_LABEL_CLASS} htmlFor={`${id}-0`}>
          {label}
        </label>
        <span className="text-[10px] text-text-muted">
          {items.filter((item) => item.trim()).length} item(s)
        </span>
      </div>

      <div className="flex flex-col gap-2">
        {items.map((item, index) => (
          <div key={index} className="flex items-center gap-2">
            <input
              id={`${id}-${index}`}
              className={FIELD_INPUT_CLASS}
              placeholder={placeholder}
              value={item}
              onChange={(event) => updateItem(index, event.target.value)}
              disabled={disabled}
            />
            <button
              type="button"
              onClick={() => removeItem(index)}
              disabled={disabled || items.length === 1}
              title={`Remove ${label.replace(/s$/, '')} ${index + 1}`}
              aria-label={`Remove ${label.replace(/s$/, '')} ${index + 1}`}
              className="cursor-pointer p-2.5 bg-accent-danger/5 hover:bg-accent-danger/10 border border-accent-danger/10 hover:border-accent-danger/25 text-accent-danger rounded-md flex items-center justify-center transition-all disabled:opacity-40"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onChange([...items, ''])}
        disabled={disabled}
        className="self-start cursor-pointer font-semibold text-[11px] py-1.5 px-2.5 rounded-md border border-brand-border bg-brand-dark/40 hover:bg-brand-hover text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-all disabled:opacity-50"
      >
        <Plus size={13} /> {addLabel}
      </button>
    </div>
  );
}
