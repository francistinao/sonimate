import { Presence } from '@sonimate/react';
import { useState } from 'react';
import { play } from 'sonimate';
import { isEffect } from 'sonimate/effects';
import { usePlayground } from '../config/config-context.tsx';
import { presenceStyles } from '../config/playground-config.ts';

export function TaskList() {
  const { config, transition } = usePlayground();
  const { enter, exit } = presenceStyles[config.presence.style];
  const fallback = isEffect(enter) ? {} : { transition: 'snappy' as const };
  const timing = transition ? { transition } : fallback;
  const audible = config.intent.sound;
  const [tasks, setTasks] = useState(['Write the brief', 'Review the draft']);
  const [count, setCount] = useState(1);

  const add = () => {
    setTasks((current) => [...current, `New task ${count}`]);
    setCount((current) => current + 1);
    if (audible) void play('tick');
  };

  const remove = (task: string) => {
    setTasks((current) => current.filter((entry) => entry !== task));
    if (audible) void play('close');
  };

  return (
    <div className="tasks">
      <button type="button" className="button" data-testid="task-add" onClick={add}>
        Add task
      </button>
      <ul className="cards" data-testid="task-list">
        <Presence enter={enter} exit={exit} {...timing}>
          {tasks.map((task) => (
            <li key={task} className="card task" data-testid="task">
              <span>{task}</span>
              <button
                type="button"
                className="task-remove"
                aria-label={`Remove ${task}`}
                data-testid="task-remove"
                onClick={() => remove(task)}
              >
                ×
              </button>
            </li>
          ))}
        </Presence>
      </ul>
    </div>
  );
}
