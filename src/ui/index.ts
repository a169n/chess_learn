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
export { EASE, hurry, play } from './motion';
export { flash, glow, setUp, shakeHead, shine, type Stop, tipKing } from './onBoard';
export { overtake, untilOvertaken } from './overtake';
export { ComingTai, PeekingTai } from './PeekingTai';
export { ProgressBar, type ProgressBarProps } from './ProgressBar';
export { Select, type SelectProps } from './Select';
export { Slider, type SliderProps } from './Slider';
export { Spinner, type SpinnerProps } from './Spinner';
export { Tabs, type TabsProps } from './Tabs';
export { type Mood, Tai, type TaiCues, type TaiProps } from './Tai';
export type { Feeling } from './taiFeelings';
export type { TaiLife } from './taiLife';
export { type ToastKind, useToast } from './Toast';
export { Toggle, type ToggleProps } from './Toggle';
export { useMoves } from './useMoves';
export { along, type Glance, type TaiMoment, useAttention, useTaiMoment } from './useTaiMoment';
