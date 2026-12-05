/* Pilihan satu dari beberapa, berbentuk chip 3 kolom. Di baliknya radio biasa. */
export default function Chips<T extends string>({
  legend,
  options,
  value,
  onChange,
  label = (v) => v,
  testId,
}: {
  legend: string
  options: readonly T[]
  value: T
  onChange: (value: T) => void
  label?: (value: T) => string
  testId: string
}) {
  return (
    <fieldset data-testid={testId}>
      <legend className="field-label mb-2">{legend}</legend>
      <div className="grid grid-cols-3 gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="flex min-h-11 cursor-pointer items-center justify-center rounded-ctl border border-chip-line bg-white px-1 text-center text-[13px] font-semibold text-ink-soft shadow-chip has-checked:border-[1.5px] has-checked:border-accent has-checked:bg-peach has-checked:font-bold has-checked:text-accent-ink has-checked:shadow-chip-on has-focus-visible:outline-2"
          >
            <input type="radio" name={testId} className="sr-only" checked={value === option} onChange={() => onChange(option)} />
            {label(option)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
