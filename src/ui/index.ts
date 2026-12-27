// The UI kit: the controls every screen is built from. They are styled with the design
// tokens only (src/styles/tokens.css) and take their words from the dictionaries.
//
// Components that show words of their own (Modal, Spinner, toasts) need the page language,
// so everything here is meant to be used inside <AppShell>.
export { AppShell, type AppShellProps } from './AppShell';
export { Badge, type BadgeProps } from './Badge';
export { Button, type ButtonProps, LinkButton, type LinkButtonProps } from './Button';
export { Card, type CardProps } from './Card';
export { IconButton, type IconButtonProps } from './IconButton';
export { Modal, type ModalProps } from './Modal';
export { ProgressBar, type ProgressBarProps } from './ProgressBar';
export { Select, type SelectProps } from './Select';
export { Slider, type SliderProps } from './Slider';
export { Spinner, type SpinnerProps } from './Spinner';
export { Tabs, type TabsProps } from './Tabs';
export { type Mood, Tai } from './Tai';
export { type ToastKind, useToast } from './Toast';
export { Toggle, type ToggleProps } from './Toggle';
