import { useId, type ComponentProps, type ReactNode } from 'react'

type FieldProps = { label: string; error?: string }
type ControlProps = { id: string; className: string; 'aria-invalid': boolean; 'aria-describedby'?: string }

function Field({ label, error, children }: FieldProps & { children: (control: ControlProps) => ReactNode }) {
  const id = useId()
  const errorId = `${id}-error`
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
        'aria-describedby': error ? errorId : undefined,
      })}
      {error && (
        <p id={errorId} className="mt-2 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  )
}

export function TextField({ label, error, ...props }: FieldProps & ComponentProps<'input'>) {
  return (
    <Field label={label} error={error}>
      {(control) => <input {...props} {...control} />}
    </Field>
  )
}

export function TextArea({ label, error, ...props }: FieldProps & ComponentProps<'textarea'>) {
  return (
    <Field label={label} error={error}>
      {(control) => <textarea rows={6} {...props} {...control} />}
    </Field>
  )
}
