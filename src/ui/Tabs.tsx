import type { KeyboardEvent, ReactNode } from 'react';
import { cx } from '@/lib/cx';
import styles from './Tabs.module.css';

export interface TabsProps {
  tabs: { id: string; label: ReactNode }[];
  /** The id of the selected tab. */
  active: string;
  onChange: (id: string) => void;
}

/**
 * A row of tabs. It renders only the row: the page shows the content of the active tab
 * itself. Arrow keys, Home and End move between tabs and select them.
 */
export function Tabs({ tabs, active, onChange }: TabsProps) {
  const hasActive = tabs.some((tab) => tab.id === active);

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    // With Alt, Ctrl or Cmd held the key belongs to the browser: Alt+Left goes back a page.
    if (event.altKey || event.ctrlKey || event.metaKey) return;

    const buttons = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    );
    const current = buttons.findIndex((button) => button === event.target);
    if (current < 0) return;

    let next: number;
    if (event.key === 'ArrowRight') next = (current + 1) % buttons.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + buttons.length) % buttons.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = buttons.length - 1;
    else return;

    event.preventDefault();
    buttons[next]?.focus();
    const tab = tabs[next];
    if (tab) onChange(tab.id);
  }

  return (
    <div role="tablist" className={styles.tabs} onKeyDown={onKeyDown}>
      {tabs.map((tab, index) => {
        const selected = tab.id === active;
        // Only one tab is in the Tab order: the selected one, or the first when none is.
        const reachable = selected || (!hasActive && index === 0);
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={reachable ? 0 : -1}
            className={cx(styles.tab, selected && styles.active)}
            onClick={(event) => {
              // A row too narrow for its tabs scrolls sideways: show the chosen tab whole.
              event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' });
              onChange(tab.id);
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
