// "Skip lesson" is a plain link to the next lesson. The player adds that the lesson is
// remembered as skipped. The link stands in the line above the player, which is part of the
// page; a phone scrolls that line away, and the player shows the link once more (LessonPlayer).
import { useEffect } from 'react';
import { skipLesson } from './progress';

type Click = Pick<MouseEvent, 'metaKey' | 'ctrlKey' | 'shiftKey' | 'altKey' | 'preventDefault'>;

/** Follows a "Skip lesson" link once the lesson is marked as skipped. */
export function leaveLesson(event: Click, lessonId: string, href: string): void {
  // A link that is opened in another tab is only looked at.
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  void skipLesson(lessonId).finally(() => window.location.assign(href));
}

/** `isOver`: the result is shown, which leads on by itself, and the link steps aside. */
export function useSkipLink(lessonId: string, isOver: boolean): void {
  useEffect(() => {
    const link = document.querySelector<HTMLAnchorElement>('[data-skip-lesson]');
    if (!link) return;
    link.style.visibility = isOver ? 'hidden' : '';
    const skip = (event: MouseEvent) => leaveLesson(event, lessonId, link.href);
    link.addEventListener('click', skip);
    return () => link.removeEventListener('click', skip);
  }, [lessonId, isOver]);
}
