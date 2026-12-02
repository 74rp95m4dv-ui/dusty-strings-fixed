import type { ReactElement, SVGProps } from "react";

export type IconName =
  | "home"
  | "career"
  | "studio"
  | "live"
  | "office"
  | "settings"
  | "arrow"
  | "check"
  | "plus"
  | "minus"
  | "close";

const GLYPHS: Record<IconName, ReactElement> = {
  home: (
    <>
      <path d="M3 10.5 12 3l9 7.5" />
      <path d="M5.5 9.5V21h13V9.5" />
      <path d="M10 21v-6h4v6" />
    </>
  ),
  career: (
    <>
      <path d="M3 20h18" />
      <path d="M5.5 20V12" />
      <path d="M10 20V8.5" />
      <path d="M14.5 20V5" />
      <path d="M19 20v-4.5" />
    </>
  ),
  studio: (
    <>
      <path d="M7 3v18" />
      <path d="M12 3v18" />
      <path d="M17 3v18" />
      <path d="M4.5 9h5" />
      <path d="M9.5 15h5" />
      <path d="M14.5 7h5" />
    </>
  ),
  live: (
    <>
      <path d="M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V8Z" />
      <path d="M9 8v12" strokeDasharray="2 3" />
    </>
  ),
  office: (
    <>
      <path d="M3 8h18v12H3z" />
      <path d="M9 8V5h6v3" />
      <path d="M3 13h18" />
    </>
  ),
  settings: (
    <>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
      <circle cx="9" cy="7" r="2" />
      <circle cx="15" cy="12" r="2" />
      <circle cx="8" cy="17" r="2" />
    </>
  ),
  arrow: (
    <>
      <path d="M4 12h15" />
      <path d="m14 7 5 5-5 5" />
    </>
  ),
  check: <path d="m4 12 5 5L20 6" />,
  plus: (
    <>
      <path d="M12 4v16" />
      <path d="M4 12h16" />
    </>
  ),
  minus: <path d="M4 12h16" />,
  close: (
    <>
      <path d="m5 5 14 14" />
      <path d="m19 5-14 14" />
    </>
  ),
};

type IconProps = { name: IconName } & SVGProps<SVGSVGElement>;

export default function Icon({ name, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {GLYPHS[name]}
    </svg>
  );
}
