import { Search, X } from 'lucide-react';
import {
  useId,
  type InputHTMLAttributes,
  type KeyboardEvent,
  type ReactNode,
  type SelectHTMLAttributes,
} from 'react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  helperText?: string;
  error?: string;
}

export function Input({ label, helperText, error, className = '', id, ...rest }: TextInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const errorId = `${inputId}-err`;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-medium text-[var(--text-primary)]">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:bg-[var(--state-disabled-bg)]"
        {...rest}
      />
      {helperText && !error && (
        <span className="text-xs text-[var(--text-muted)]">{helperText}</span>
      )}
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-[var(--data-error)]">
          {error}
        </span>
      )}
    </div>
  );
}

interface SearchInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  onClear?: () => void;
}

export function SearchInput({
  label,
  value,
  onClear,
  className = '',
  id,
  ...rest
}: SearchInputProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const hasValue = typeof value === 'string' && value.length > 0;
  return (
    <div className={`relative flex items-center ${className}`}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-3 h-4 w-4 text-[var(--text-muted)]"
      />
      <input
        id={inputId}
        type="search"
        value={value}
        className="min-h-10 w-full rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] py-2 pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] [&::-webkit-search-cancel-button]:hidden"
        {...rest}
      />
      {hasValue && onClear && (
        <button
          type="button"
          onClick={onClear}
          aria-label="Clear search query"
          className="absolute right-2 inline-flex h-7 w-7 items-center justify-center rounded-[var(--radius-xs)] text-[var(--text-muted)] hover:bg-[var(--state-hover)] hover:text-[var(--text-primary)]"
        >
          <X aria-hidden="true" className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: SelectOption[];
}

export function Select({ label, options, className = '', id, ...rest }: SelectProps) {
  const autoId = useId();
  const selectId = id ?? autoId;
  return (
    <div className={`flex min-w-0 max-w-full flex-col gap-1.5 ${className}`}>
      <label htmlFor={selectId} className="text-sm font-medium text-[var(--text-primary)]">
        {label}
      </label>
      <select
        id={selectId}
        className="min-h-10 w-full max-w-full min-w-0 rounded-[var(--radius-sm)] border border-[var(--border-strong)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-primary)]"
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
}

export function Checkbox({ label, id, className = '', ...rest }: CheckboxProps) {
  const autoId = useId();
  const checkId = id ?? autoId;
  return (
    <label
      htmlFor={checkId}
      className={`inline-flex min-h-9 cursor-pointer items-center gap-2.5 text-sm text-[var(--text-primary)] ${className}`}
    >
      <input
        id={checkId}
        type="checkbox"
        className="h-4 w-4 rounded-[var(--radius-xs)] border-[var(--border-strong)] accent-[var(--accent-primary)]"
        {...rest}
      />
      <span>{label}</span>
    </label>
  );
}

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  shortLabel?: string;
  title?: string;
  ariaLabel?: string;
}

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: SegmentedOption<T>[];
  onChange: (next: T) => void;
  size?: 'sm' | 'md';
  compactLabels?: boolean;
  className?: string;
}

export function SegmentedControl<T extends string>({
  label,
  value,
  options,
  onChange,
  size = 'md',
  compactLabels = false,
  className = '',
}: SegmentedControlProps<T>) {
  const handleKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const idx = options.findIndex((o) => o.value === value);
    if (idx < 0) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      onChange(options[(idx + 1) % options.length]!.value);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      onChange(options[(idx - 1 + options.length) % options.length]!.value);
    }
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      tabIndex={-1}
      onKeyDown={handleKeyDown}
      className={`inline-flex items-center rounded-[var(--radius-pill)] border border-[var(--border-subtle)] bg-[var(--bg-recessed)] p-0.5 ${className}`}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
            <button
              key={opt.value}
              type="button"
              role="radio"
              aria-checked={selected}
              aria-label={opt.ariaLabel ?? opt.label}
              title={opt.title ?? opt.ariaLabel ?? opt.label}
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(opt.value)}
              className={`rounded-[var(--radius-pill)] border transition-colors duration-[var(--motion-instant)] ${
                size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-xs sm:text-sm'
              } ${
                selected
                  ? 'border-[var(--border-strong)] bg-[var(--bg-surface)] font-semibold text-[var(--accent-primary)] shadow-[var(--shadow-subtle)]'
                  : 'border-transparent font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {compactLabels && opt.shortLabel ? opt.shortLabel : opt.label}
            </button>
        );
      })}
    </div>
  );
}

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  label: string;
  activeTab: string;
  onChange: (tabId: string) => void;
  tabs: TabItem[];
  className?: string;
}

export function Tabs({ label, activeTab, onChange, tabs, className = '' }: TabsProps) {
  const baseId = useId();
  const active = tabs.find((t) => t.id === activeTab) ?? tabs[0];
  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className="flex flex-wrap gap-1 border-b border-[var(--border-subtle)]"
      >
        {tabs.map((tab) => {
          const isSelected = tab.id === active?.id;
          return (
            <button
              key={tab.id}
              id={`${baseId}-tab-${tab.id}`}
              role="tab"
              type="button"
              aria-selected={isSelected}
              aria-controls={`${baseId}-panel-${tab.id}`}
              onClick={() => onChange(tab.id)}
              className={`min-h-10 border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
                isSelected
                  ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]'
                  : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {active && (
        <div
          id={`${baseId}-panel-${active.id}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${active.id}`}
          className="pt-4"
        >
          {active.content}
        </div>
      )}
    </div>
  );
}

interface SliderProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: string;
  displayValue: string;
}

export function Slider({ label, displayValue, id, className = '', ...rest }: SliderProps) {
  const autoId = useId();
  const sliderId = id ?? autoId;
  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between text-sm">
        <label htmlFor={sliderId} className="font-medium text-[var(--text-primary)]">
          {label}
        </label>
        <span className="font-tabular font-semibold text-[var(--accent-primary)]">
          {displayValue}
        </span>
      </div>
      <input
        id={sliderId}
        type="range"
        className="h-2 w-full cursor-pointer accent-[var(--accent-primary)]"
        {...rest}
      />
    </div>
  );
}

interface FilterChipProps {
  label: string;
  active: boolean;
  onClick: () => void;
}

export function FilterChip({ label, active, onClick }: FilterChipProps) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`min-h-9 rounded-[var(--radius-pill)] border px-3 py-1 text-xs font-medium transition-colors ${
        active
          ? 'border-[var(--accent-primary)] bg-[var(--accent-primary-soft)] text-[var(--accent-primary)]'
          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]'
      }`}
    >
      {label}
    </button>
  );
}
