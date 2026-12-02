import type { SVGProps } from "react";

const PATHS = {
  leaf: "M5 19c0-8 5-14 15-14 0 9-5 15-13 15M5 19c3-5 6-8 11-11",
  layers: "M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 17.5l9 5 9-5",
  tools: "M14.5 5.5a4 4 0 0 0-5 5L3 17l4 4 6.5-6.5a4 4 0 0 0 5-5l-2.5 2.5-2-2 2.5-2.5ZM15 15l6 6",
  shield: "M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Zm-3.5 9 2.5 2.5L15.5 9",
  search: "M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Zm10 17-5-5",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  check: "m5 12.5 4.5 4.5L19 7.5",
  menu: "M4 7h16M4 12h16M4 17h16",
  close: "m6 6 12 12M18 6 6 18",
  chat: "M4 5h16v11H9l-5 4V5Z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z",
  image: "M4 5h16v14H4V5Zm0 11 5-5 4 4 3-3 4 4M9 9.5h.01",
  upload: "M12 16V4m-5 5 5-5 5 5M4 20h16",
  plus: "M12 5v14M5 12h14",
  trash: "M5 7h14M10 11v6m4-6v6M7 7l1 13h8l1-13M9 7V4h6v3",
  edit: "m4 20 4-1 11-11-3-3L5 16l-1 4Z",
  eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10-3a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z",
  inbox: "M4 13 6 5h12l2 8v6H4v-6Zm0 0h5l1 2h4l1-2h5",
  home: "m3 11 9-8 9 8v9h-6v-6H9v6H3v-9Z",
  logout: "M10 4H5v16h5M14 8l5 4-5 4m5-4H9",
  external: "M14 4h6v6m0-6-9 9M18 14v6H4V6h6",
} as const;

export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 20, ...rest }: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <path d={PATHS[name]} />
    </svg>
  );
}

export const isIconName = (n: string): n is IconName => n in PATHS;
