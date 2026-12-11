import { useId } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import type { CourseDurationKey } from '../../../api/courses';
import { FIELD_INPUT_CLASS, FIELD_LABEL_CLASS } from '../../../utils/styles';
import type { CourseDurationForm } from '../utils/courseHelpers';
import StringListEditor from './StringListEditor';

interface CurriculumEditorProps {
  duration: CourseDurationKey;
  modules: CourseDurationForm[];
  onChange: (modules: CourseDurationForm[]) => void;
  disabled?: boolean;
}

export default function CurriculumEditor({
  duration,
  modules,
  onChange,
  disabled = false,
}: CurriculumEditorProps) {
  const id = useId();

  const updateModule = (index: number, patch: Partial<CourseDurationForm>) => {
    onChange(
      modules.map((module, moduleIndex) =>
        moduleIndex === index ? { ...module, ...patch } : module
      )
    );
  };

  const removeModule = (index: number) => {
    onChange(modules.filter((_, moduleIndex) => moduleIndex !== index));
  };

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs text-text-secondary">
          <span className="font-semibold text-text-primary">{duration}</span> ·{' '}
          {modules.length} module(s)
        </p>
        <button
          type="button"
          onClick={() => onChange([...modules, { title: '', topics: [''] }])}
          disabled={disabled}
          className="cursor-pointer font-semibold text-[11px] py-1.5 px-2.5 rounded-md border border-brand-border bg-brand-dark/40 hover:bg-brand-hover text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-all disabled:opacity-50"
        >
          <Plus size={13} /> Add module
        </button>
      </div>

      {modules.length === 0 ? (
        <div className="rounded-lg border border-dashed border-brand-border bg-brand-dark/30 py-6 text-center text-xs text-text-muted">
          No modules for this duration yet. Add one to define its curriculum.
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {modules.map((module, index) => (
            <div
              key={index}
              className="glass-panel p-4 flex flex-col gap-4 border border-brand-border/70"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[10px] font-bold text-text-muted uppercase tracking-wider">
                  Module {index + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeModule(index)}
                  disabled={disabled}
                  title={`Remove module ${index + 1}`}
                  aria-label={`Remove module ${index + 1}`}
                  className="cursor-pointer p-1.5 bg-accent-danger/5 hover:bg-accent-danger/10 border border-accent-danger/10 hover:border-accent-danger/25 text-accent-danger rounded-md flex items-center justify-center transition-all disabled:opacity-50"
                >
                  <Trash2 size={13} />
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className={FIELD_LABEL_CLASS} htmlFor={`${id}-${index}`}>
                  Module Title
                </label>
                <input
                  id={`${id}-${index}`}
                  className={FIELD_INPUT_CLASS}
                  placeholder="e.g., Week 01 - JavaScript Fundamentals"
                  value={module.title}
                  onChange={(event) =>
                    updateModule(index, { title: event.target.value })
                  }
                  disabled={disabled}
                  required
                />
              </div>

              <StringListEditor
                label="Topics"
                items={module.topics}
                onChange={(topics) => updateModule(index, { topics })}
                placeholder="e.g., Variables, Functions & Arrays"
                addLabel="Add topic"
                disabled={disabled}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
