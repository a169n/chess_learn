import { SITE } from '@/site.config';

/** Words used on every page: navigation, generic buttons, the header, the footer. */
export const common = {
  siteName: SITE.names.en.full,
  nav: {
    learn: 'Learn',
    puzzles: 'Puzzles',
    play: 'Play',
    review: 'Review',
    analysis: 'Analysis',
    settings: 'Settings',
    about: 'About',
  },
  actions: {
    next: 'Next',
    back: 'Back',
    close: 'Close',
    cancel: 'Cancel',
    retry: 'Retry',
    hint: 'Hint',
    solution: 'Solution',
    continue: 'Continue',
  },
  /** In place of what the engine would say, where the browser is too old for it. */
  oldBrowser: 'The chess engine needs a newer browser. On an iPhone that is iOS 16.4 or later.',
  /** Above a page that does nothing in a browser without scripts. */
  needsScripts: 'This page needs JavaScript. Switch it on in your browser and load the page again.',
  loading: 'Loading…',
  error: 'Something went wrong',
  header: {
    /** Name of the navigation landmark, for screen readers. */
    sections: 'Sections',
    skipToContent: 'Skip to content',
  },
  footer: {
    promise: 'Free for everyone. No ads, no account needed.',
    sourceCode: 'Source code',
  },
  chooseLanguage: 'Choose a language',
  notFound: {
    title: 'Page not found',
    text: 'There is no page at this address. It may have moved, or the address may be mistyped.',
    home: 'Go to the home page',
  },
};
