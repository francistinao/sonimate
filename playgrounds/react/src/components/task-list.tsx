import { Presence } from '@sonimate/react';
import { useState } from 'react';
import { play } from 'sonimate';

const appear = { opacity: 0, scale: 0.96 };

export function TaskList() {
  const [tasks, setTasks] = useState(['Write the brief', 'Review the draft']);
  const [count, setCount] = useState(1);

  const add = () => {
    setTasks((current) => [...current, `New task ${count}`]);
    setCount((current) => current + 1);
    play('tick');
  };

  const remove = (task: string) => {
    setTasks((current) => current.filter((entry) => entry !== task));
    play('close');
  };

  return (
    <div className="tasks">
      <button type="button" className="button" data-testid="task-add" onClick={add}>
        Add task
      </button>
      <ul className="cards" data-testid="task-list">
        <Presence enter={appear} exit={appear} transition="snappy">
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
