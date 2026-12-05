/* Pilihan satu dari beberapa, berbentuk chip. Di baliknya radio biasa. */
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
      <legend className="mb-1 text-sm">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option}
            className="cursor-pointer rounded-full border border-slate-300 bg-white px-4 py-2 text-sm has-checked:border-emerald-700 has-checked:bg-emerald-700 has-checked:text-white has-focus-visible:outline-2"
          >
            <input type="radio" name={testId} className="sr-only" checked={value === option} onChange={() => onChange(option)} />
            {label(option)}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
