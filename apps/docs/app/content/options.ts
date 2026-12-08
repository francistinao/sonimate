import { type OptionRow, topics } from '@sonimate/cli/reference';

export const optionTables: Readonly<Record<string, readonly OptionRow[]>> = Object.fromEntries(
  topics.filter((topic) => topic.options.length > 0).map((topic) => [topic.id, topic.options]),
);
