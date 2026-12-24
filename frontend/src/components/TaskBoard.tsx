import { useState } from 'react';

import { dayTime } from '../data/dates';
import { taskStatusLabels } from '../data/labels';
import type { RoleCode, Task, TaskStatus } from '../data/types';
import { Avatar } from './Avatar';
import { Dialog } from './Dialog';
import { Field, isWebLink, useForm } from './Field';
import styles from './TaskBoard.module.css';

interface TaskBoardProps {
  tasks: Task[];
  people: { name: string; role: RoleCode }[];
  defaultDue: string;
  onChange: (tasks: Task[]) => void;
}

const statuses = Object.entries(taskStatusLabels) as [TaskStatus, string][];

export function TaskBoard({ tasks, people, defaultDue, onChange }: TaskBoardProps) {
  const [editing, setEditing] = useState<Task | null>(null);
  const [movedId, setMovedId] = useState<number | null>(null);

  const save = (task: Task) => {
    onChange(tasks.some(({ id }) => id === task.id) ? tasks.map((item) => (item.id === task.id ? task : item)) : [...tasks, task]);
    setEditing(null);
  };
  const newTask = (): Task => ({
    id: Math.max(0, ...tasks.map(({ id }) => id)) + 1,
    title: '',
    assignee: people[0].name,
    due: defaultDue,
    status: 'TODO',
  });

  return (
    <>
      <div className={styles.board}>
        {statuses.map(([status, label]) => {
          const inColumn = tasks.filter((task) => task.status === status);
          return (
            <section key={status} className={styles.column} data-status={status}>
              <h2>
                {label} <span>{inColumn.length}</span>
              </h2>
              <ul>
                {inColumn.map((task) => (
                  <li key={task.id} className={styles.task}>
                    <h3>{task.title}</h3>
                    <div className={styles.assignee}>
                      <Avatar name={task.assignee} role={people.find(({ name }) => name === task.assignee)?.role} size={32} />
                      <span>
                        {task.assignee.split(' ')[0]}, {dayTime(`${task.due}:00+05:00`)}
                      </span>
                    </div>
                    <div className={styles.controls}>
                      <select
                        aria-label={`Status of "${task.title}"`}
                        value={task.status}
                        // The card appears again in another column, and the focus follows it.
                        autoFocus={task.id === movedId}
                        onChange={(event) => {
                          setMovedId(task.id);
                          save({ ...task, status: event.target.value as TaskStatus });
                        }}
                      >
                        {statuses.map(([value, text]) => (
                          <option key={value} value={value}>
                            {text}
                          </option>
                        ))}
                      </select>
                      <button type="button" aria-label={`Edit "${task.title}"`} onClick={() => setEditing(task)}>
                        Edit
                      </button>
                      {task.link && (
                        <a href={task.link} target="_blank" rel="noreferrer">
                          Work link
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {status === 'TODO' && (
                <button type="button" className={styles.add} onClick={() => setEditing(newTask())}>
                  Add a task
                </button>
              )}
            </section>
          );
        })}
      </div>
      {editing && <TaskDialog task={editing} people={people} onSave={save} onClose={() => setEditing(null)} />}
    </>
  );
}

interface TaskDialogProps {
  task: Task;
  people: TaskBoardProps['people'];
  onSave: (task: Task) => void;
  onClose: () => void;
}

function TaskDialog({ task, people, onSave, onClose }: TaskDialogProps) {
  const { values, errors, set, submit } = useForm({ ...task, link: task.link ?? '' }, ({ title, due, link }) => ({
    title: title.trim() ? undefined : 'Write what needs to be done',
    due: due ? undefined : 'Choose a date and time',
    link: !link || isWebLink(link) ? undefined : 'Use a full link that starts with https://',
  }));

  return (
    <Dialog title={task.title ? 'Edit task' : 'New task'} onClose={onClose}>
      <form className="stack" noValidate onSubmit={submit((valid) => onSave({ ...valid, link: valid.link || undefined }))}>
        <Field label="Task" error={errors.title}>
          {(control) => <input {...control} value={values.title} maxLength={120} onChange={(event) => set({ title: event.target.value })} />}
        </Field>
        <Field label="Who does it">
          {(control) => (
            <select {...control} value={values.assignee} onChange={(event) => set({ assignee: event.target.value })}>
              {/* A finished task may belong to someone who has left the team. */}
              {[...new Set([...people.map(({ name }) => name), task.assignee])].map((name) => (
                <option key={name}>{name}</option>
              ))}
            </select>
          )}
        </Field>
        <Field label="Deadline" hint="Astana time, UTC+5" error={errors.due}>
          {(control) => <input {...control} type="datetime-local" value={values.due} onChange={(event) => set({ due: event.target.value })} />}
        </Field>
        <Field label="Link to the work, if there is one" error={errors.link}>
          {(control) => <input {...control} type="url" value={values.link} onChange={(event) => set({ link: event.target.value })} />}
        </Field>
        <div className="row actions-full">
          <button className="button button-primary">Save task</button>
          <button type="button" className="button" onClick={onClose}>
            Cancel
          </button>
        </div>
      </form>
    </Dialog>
  );
}
