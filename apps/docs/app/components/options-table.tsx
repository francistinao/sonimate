import type { OptionRow } from '@sonimate/cli/reference';

export function OptionsTable({ rows }: { rows: readonly OptionRow[] }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-raised shadow-[var(--shadow-raised)]">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-line border-b text-[11.5px] text-ink-soft">
            <th className="px-4 py-2 font-semibold">Option</th>
            <th className="px-4 py-2 font-semibold">Type</th>
            <th className="px-4 py-2 font-semibold">Default</th>
            <th className="px-4 py-2 font-semibold">What it does</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-line border-b align-top last:border-0">
              <td className="whitespace-nowrap px-4 py-2.5">
                <code className="rounded bg-fill px-1 py-0.5 font-mono text-[12px]">
                  {row.name}
                </code>
              </td>
              <td className="px-4 py-2.5 font-mono text-[12px] text-ink-soft">{row.type}</td>
              <td className="whitespace-nowrap px-4 py-2.5 font-mono text-[12px] text-ink-soft">
                {row.defaultValue}
              </td>
              <td className="px-4 py-2.5 text-ink-soft">{row.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
