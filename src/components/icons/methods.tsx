import type { ComponentProps, ComponentType } from "react";

import type { BrewMethod } from "@/lib/brew-methods";

type IconProps = ComponentProps<"svg">;

// Drawn on a 24px grid with a 1.6 stroke in currentColor, to sit alongside lucide icons.
function MethodIcon({ children, ...props }: IconProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function V60Icon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M3.5 4.5h17l-6 8.5h-5z" />
      <path d="M8 7.5h8M10 10.2h4" />
      <path d="M5.5 15h13" />
      <path d="M7.5 17.5h9v1.5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z" />
    </MethodIcon>
  );
}

export function KalitaWaveIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M3.5 4.5h17l-4 8.5h-9z" />
      <path d="M5 7c1.2-.9 1.8.9 3 0s1.8.9 3 0 1.8.9 3 0 1.8.9 3 0 1.8.9 2.5.2" />
      <path d="M10.5 13v1M13.5 13v1" />
      <path d="M5.5 15h13" />
      <path d="M7.5 17.5h9v1.5a2 2 0 0 1-2 2h-5a2 2 0 0 1-2-2z" />
    </MethodIcon>
  );
}

export function ChemexIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M6.5 2.5h11l-4.3 7.6a1.6 1.6 0 0 0 0 1.6l5.6 8.3a1 1 0 0 1-.8 1.5H6a1 1 0 0 1-.8-1.5l5.6-8.3a1.6 1.6 0 0 0 0-1.6z" />
      <path d="M9.4 8.2h5.2l-1.2 4.4h-2.8z" />
      <path d="M7.4 17.5h9.2" />
    </MethodIcon>
  );
}

export function AeroPressIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M8.5 2.5h7v2.5h-7z" />
      <path d="M9.5 5v4M14.5 5v4" />
      <path d="M7 8.5h10v9.5H7z" />
      <path d="M5.5 18h13v2.5h-13z" />
      <path d="M9 11.5h2M9 14h2" />
    </MethodIcon>
  );
}

export function FrenchPressIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M11.5 2.5v4.5M9.5 2.5h4" />
      <path d="M5.5 7h12" />
      <path d="M6 7v12a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2V7" />
      <path d="M17 9.5h1.5a1.5 1.5 0 0 1 1.5 1.5v4.5a1.5 1.5 0 0 1-1.5 1.5H17" />
      <path d="M6.5 12h10" />
    </MethodIcon>
  );
}

export function CleverIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M3.5 4.5h17l-5 9h-7z" />
      <path d="M9.5 13.5h5v2.5h-5z" />
      <path d="M8 7.5h8" />
      <path d="M5 18.5h14" />
      <path d="M12 16v2.5" />
    </MethodIcon>
  );
}

export function EspressoIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M5.5 9h11v3.5a4.5 4.5 0 0 1-4.5 4.5h-2a4.5 4.5 0 0 1-4.5-4.5z" />
      <path d="M16.5 10h1a2.2 2.2 0 0 1 0 4.4h-1.3" />
      <path d="M3.5 20.5h17" />
      <path d="M9 3c-.8 1 .8 1.8 0 3M12.5 3c-.8 1 .8 1.8 0 3" />
    </MethodIcon>
  );
}

export function MokaPotIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M11 2.5h2" />
      <path d="M8 4h8l1.5 6.5h-11z" />
      <path d="M7.5 10.5h9v2h-9z" />
      <path d="M6.5 12.5h11L16 21H8z" />
      <path d="M17 5.5l2.5.5v5" />
      <path d="M8 4l-2 1.2" />
    </MethodIcon>
  );
}

export function ColdBrewIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M6.5 3.5h11v2.5h-11z" />
      <path d="M7 6v13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2V6" />
      <path d="M9.5 10l2.4-.6.6 2.4-2.4.6z" />
      <path d="M12.2 14.2l2.4.4-.4 2.4-2.4-.4z" />
    </MethodIcon>
  );
}

export function OtherIcon(props: IconProps) {
  return (
    <MethodIcon {...props}>
      <path d="M4 11h11v7.5a2.5 2.5 0 0 1-2.5 2.5h-6A2.5 2.5 0 0 1 4 18.5z" />
      <path d="M6.5 11V9.8a3 3 0 0 1 6 0V11" />
      <path d="M15 17c3.5 0 4-6 6-9" />
      <path d="M9.5 6.8V5.5" />
    </MethodIcon>
  );
}

export const methodIcons = {
  V60: V60Icon,
  KALITA_WAVE: KalitaWaveIcon,
  CHEMEX: ChemexIcon,
  AEROPRESS: AeroPressIcon,
  FRENCH_PRESS: FrenchPressIcon,
  CLEVER: CleverIcon,
  ESPRESSO: EspressoIcon,
  MOKA_POT: MokaPotIcon,
  COLD_BREW: ColdBrewIcon,
  OTHER: OtherIcon,
} satisfies Record<BrewMethod, ComponentType<IconProps>>;
