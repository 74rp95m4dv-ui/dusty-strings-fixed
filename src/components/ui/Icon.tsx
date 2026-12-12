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
      <path d="M4 21V10a8 8 0 0 1 16 0v11zM7 12v-2a5 5 0 0 1 10 0v2zM4 15h16M9 16l3 4 3-4"/>
      <circle cx="12" cy="10" r="1.7"/>
    </>
  ),
  career: (
    <>
      <circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/>
      <path d="M5 12a7 7 0 0 1 7-7M19 12a7 7 0 0 1-7 7M11 12h2"/>
    </>
  ),
  studio: (
    <>
      <rect x="7" y="2" width="10" height="13" rx="5"/>
      <path d="M4 10a8 8 0 0 0 16 0M12 18v4M8 22h8M7 7h3m4 0h3M7 10h3m4 0h3"/>
    </>
  ),
  live: (
    <>
      <path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM16 6v2m0 3v2m0 3v2"/>
      <path d="m9 8 1 3 3 .2-2.4 1.8.8 3L9 14l-2.4 2 .8-3L5 11.2 8 11z"/>
    </>
  ),
  office: (
    <>
      <path d="M2 5h20v14H2zM3 6l9 7 9-7M3 18l6-7m6 0 6 7"/>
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
