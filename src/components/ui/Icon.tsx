import type { ReactElement, SVGProps } from "react";

export type IconName =
  | "streaming"
  | "home"
  | "career"
  | "studio"
  | "live"
  | "row"
  | "wealth"
  | "office"
  | "settings"
  | "arrow"
  | "check"
  | "plus"
  | "minus"
  | "close" | "more" | "calendar" | "tour" | "promote";

const GLYPHS: Record<IconName, ReactElement> = {
  more:<><circle cx="4" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="20" cy="12" r="1"/></>,
  calendar:<path d="M3 5h18v16H3zM3 10h18M7 3v4M17 3v4"/>,
  tour:<><rect x="2" y="4" width="20" height="13" rx="3"/><path d="M2 12h20M16 4v8"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></>,
  promote:<path d="M3 9h6l11-5v16L9 15H3zM9 9v6M5 15l2 6h4l-2-6"/>,
  home:<path d="M3 10 12 3l9 7v11h-6v-7H9v7H3z"/>,
  career:<path d="M3 20V13h4v7H3zm7 0V8h4v12h-4zm7 0V3h4v17h-4z"/>,
  streaming:<><circle cx="12" cy="12" r="2"/><path d="M7 6q-5 6 0 12M17 6q5 6 0 12M4 3q-7 9 0 18M20 3q7 9 0 18"/></>,
  studio:<path d="M2 5h5m4 0h11M2 12h12m4 0h4M2 19h7m4 0h9M7 3h4v4H7zM14 10h4v4h-4zM9 17h4v4H9z"/>,
  live:<><rect x="8" y="2" width="8" height="13" rx="4"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M8 22h8"/></>,
  row:<path d="M5 3h14v18H5zM3 7h4M3 12h4M3 17h4M10 8h6M10 12h6M10 16h4"/>,
  wealth:<path d="M2 9 7 3h10l5 6-10 12L2 9Zm0 0h20M9 3 7 9l5 12 5-12-2-6"/>,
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
