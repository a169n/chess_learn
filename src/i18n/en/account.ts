/** The account page: sign-up, sign-in and who is signed in. */
export const account = {
  title: 'Account',
  description: 'Sign in to your account or make one. The whole site works without it too.',
  lead: 'You need no account: the whole site works without one.',
  tabs: { signIn: 'Sign in', signUp: 'Sign up' },
  email: 'Email',
  password: 'Password',
  passwordHint: (least: number) => `At least ${least} characters.`,
  showPassword: 'Show the password',
  submit: { signIn: 'Sign in', signUp: 'Create an account' },
  letter: {
    title: 'Check your email',
    text: (email: string) =>
      `If ${email} has no account yet, a letter with a link is on its way. Open the link to finish. If you already have an account, just sign in.`,
    again: 'Send the letter again',
    sent: 'The letter is sent again',
  },
  signedIn: 'You are signed in as',
  signOut: 'Sign out',
  welcome: 'You are signed in',
  goodbye: 'You are signed out',
  progress:
    'Your progress is saved in this browser only, not in the account. To take it to another device, use the file in the settings.',
  toSettings: 'Open the settings',
  errors: {
    credentials: 'The email or the password is wrong.',
    unconfirmed: 'This address is not confirmed yet. Open the link in the letter we sent you.',
    taken: 'There is an account with this address already. Sign in.',
    weak: 'This password is too weak. Make it longer or mix letters, digits and signs.',
    email: 'Check the email address: it does not look right.',
    link: 'This link is too old or was used already. Try to sign in, or ask for a new letter.',
    often: 'Too many tries. Wait a little and try again.',
    mail: 'The site cannot send a letter to this address at the moment.',
    closed: 'New accounts cannot be made at the moment.',
    offline: 'No answer from the server. Check your connection and try again.',
    other: 'Something went wrong. Try again a little later.',
  },
};
