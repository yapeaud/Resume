import { useId, type ComponentProps, type ReactNode } from 'react'

type FieldProps = { label: string; error?: string; hint?: string }
type ControlProps = { id: string; className: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

function Field({ label, error, hint, children }: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ')
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">
        {label}
      </label>
      {children({
        id,
        className:
          'w-full rounded-lg border border-control bg-page px-4 py-2.5 text-base text-ink aria-invalid:border-danger',
        'aria-invalid': Boolean(error),
        'aria-describedby': describedBy || undefined,
      })}
      {hint && (
        <p id={hintId} className="mt-2 text-sm text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({ label, error, hint, ...props }: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => <input {...props} {...control} />}
    </Field>
  )
}

export function TextArea({ label, error, hint, ...props }: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => <textarea rows={6} {...props} {...control} />}
    </Field>
  )
}

type SelectProps = FieldProps & ComponentProps<'select'> & { options: { value: string; label: string }[] }

export function SelectField({ label, error, hint, options, ...props }: SelectProps) {
  return (
    <Field label={label} error={error} hint={hint}>
      {(control) => (
        <select {...props} {...control}>
          {options.map(({ value, label: text }) => (
            <option key={value} value={value}>
              {text}
            </option>
          ))}
        </select>
      )}
    </Field>
  )
}

export function CheckboxField({ label, ...props }: { label: string } & ComponentProps<'input'>) {
  return (
    <label className="flex min-h-11 items-center gap-3 font-medium">
      <input type="checkbox" className="size-5 accent-accent" {...props} />
      {label}
    </label>
  )
}
