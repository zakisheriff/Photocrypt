import type { ReactNode } from "react";

/* Icons can be see-through, so parts that touch share one path. Separate ones get darker where they meet. */
function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export const NewIcon = () => (
  <Icon>
    <path d="M9 3.5H5.5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V11" />
    <path d="M14.8 2.9a1.6 1.6 0 0 1 2.3 2.3L10.5 11.8l-3 .7.7-3z" />
  </Icon>
);

export const HelpIcon = () => (
  <Icon>
    <circle cx="10" cy="10" r="6.8" />
    <path d="M8 8a2 2 0 1 1 2.8 1.9c-.5.2-.8.6-.8 1.1v.3M10 13.6v.01" />
  </Icon>
);

export const BlogIcon = () => (
  <Icon>
    <rect x="3.8" y="3" width="12.4" height="14" rx="2.2" />
    <path d="M7 7h6M7 10h6M7 13h3.5" />
  </Icon>
);

export const InstallIcon = () => (
  <Icon>
    <rect x="5" y="2.8" width="10" height="14.4" rx="2.4" />
    <path d="M10 6.8v6.2M7.5 10.6l2.5 2.5 2.5-2.5" />
  </Icon>
);

/** Apple's Share symbol, so people can spot it in Safari. */
export const ShareIcon = () => (
  <Icon>
    <path d="M10 12.2V2.8M7 5.6l3-2.8 3 2.8M7 8.2H5.6A1.6 1.6 0 0 0 4 9.8v5.8a1.6 1.6 0 0 0 1.6 1.6h8.8a1.6 1.6 0 0 0 1.6-1.6V9.8a1.6 1.6 0 0 0-1.6-1.6H13" />
  </Icon>
);

export const MenuIcon = () => (
  <Icon>
    <path d="M3.5 7h13" />
    <path d="M3.5 13h13" />
  </Icon>
);

export const SidebarIcon = () => (
  <Icon>
    <path d="M5.4 3.8h9.2a2.6 2.6 0 0 1 2.6 2.6v7.2a2.6 2.6 0 0 1-2.6 2.6H5.4a2.6 2.6 0 0 1-2.6-2.6V6.4a2.6 2.6 0 0 1 2.6-2.6zM7.8 4v12" />
  </Icon>
);

export const UnlockIcon = () => (
  <Icon>
    <path d="M6.2 9h7.6a2.2 2.2 0 0 1 2.2 2.2v3.6a2.2 2.2 0 0 1-2.2 2.2H6.2A2.2 2.2 0 0 1 4 14.8v-3.6A2.2 2.2 0 0 1 6.2 9zM7 9V6.3a3 3 0 0 1 5.8-1.1M10 12.3v1.6" />
  </Icon>
);

export const PlusIcon = () => (
  <Icon>
    <path d="M10 4v12M4 10h12" />
  </Icon>
);

export const UpIcon = () => (
  <Icon>
    <path d="M10 16V4.5M5 9.2l5-4.9 5 4.9" />
  </Icon>
);

export const CloseIcon = () => (
  <Icon>
    <path d="m5 5 10 10M15 5 5 15" />
  </Icon>
);

export const DownloadIcon = () => (
  <Icon>
    <path d="M10 4v12M5 11.2l5 4.9 5-4.9" />
  </Icon>
);

export const TrashIcon = () => (
  <Icon>
    <path d="M3.8 5.5h12.4M8 5.5V3.8h4v1.7M5.3 5.5l.7 10.7h8l.7-10.7" />
  </Icon>
);

export const RenameIcon = () => (
  <Icon>
    <path d="M12.9 4.2a1.7 1.7 0 0 1 2.5 0l.4.4a1.7 1.7 0 0 1 0 2.5l-8.6 8.6-3.6.7.7-3.6zM11.4 5.7l2.9 2.9" />
  </Icon>
);

export const RetryIcon = () => (
  <Icon>
    <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7l2 1.9M16.5 3.7v3.5H13" />
  </Icon>
);

export const GitHubIcon = () => (
  <svg width="20" height="20" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
    <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8Z" />
  </svg>
);

export const DiceIcon = () => (
  <Icon>
    <rect x="3.2" y="3.2" width="13.6" height="13.6" rx="3.4" />
    <path d="M7 7v.01M13 7v.01M10 10v.01M7 13v.01M13 13v.01" strokeWidth="2.2" />
  </Icon>
);

export const EyeIcon = () => (
  <Icon>
    <path d="M2.2 10S5 4.8 10 4.8 17.8 10 17.8 10 15 15.2 10 15.2 2.2 10 2.2 10z" />
    <circle cx="10" cy="10" r="2.4" />
  </Icon>
);

export const EyeOffIcon = () => (
  <Icon>
    <path d="M8.1 5a7.6 7.6 0 0 1 1.9-.2c5 0 7.8 5.2 7.8 5.200a13 13 0 0 1-2 2.600M5.4 6.300A12.6 12.6 0 0 0 2.2 10S5 15.2 10 15.200a7.8 7.8 0 0 0 4.4-1.400M8.3 8.300a2.4 2.4 0 0 0 3.4 3.400M3.5 3.500l13 13" />
  </Icon>
);

export const HomeIcon = () => (
  <Icon>
    <path d="M3.5 8.8 10 3.200l6.5 5.600v6.200a1.8 1.8 0 0 1-1.8 1.800h-2.500v-4.300H7.800v4.300H5.300A1.8 1.8 0 0 1 3.5 15z" />
  </Icon>
);

/* The selected tab's icons are filled, with their details cut out. */
export const HomeFilledIcon = () => (
  <Icon>
    <path
      fill="currentColor"
      stroke="none"
      d="M3.01 8.23 9.51 2.63a.75.75 0 0 1 .98 0l6.5 5.6a.75.75 0 0 1 .26.57V15a2.55 2.55 0 0 1-2.55 2.55h-2.5a.75.75 0 0 1-.75-.75v-3.55h-2.9v3.55a.75.75 0 0 1-.75.75H5.3A2.55 2.55 0 0 1 2.75 15V8.8a.75.75 0 0 1 .26-.57z"
    />
  </Icon>
);

export const UnlockFilledIcon = () => (
  <Icon>
    <path
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
      d="M6.2 8.200h.05V6.300a3.750 3.750 0 0 1 7.240-1.370a.75.75 0 0 1-1.400.550a2.250 2.250 0 0 0-4.340.820v1.900h6.050a3 3 0 0 1 3 3v3.600a3 3 0 0 1-3 3H6.200a3 3 0 0 1-3-3v-3.600a3 3 0 0 1 3-3zM10 11.400a.8.8 0 0 0-.8.8v1.700a.8.8 0 0 0 1.6 0v-1.700a.8.8 0 0 0-.8-.8z"
    />
  </Icon>
);

export const HelpFilledIcon = () => (
  <Icon>
    <circle cx="10" cy="10" r="7.5" fill="currentColor" stroke="none" />
    <path stroke="var(--page)" d="M8 8a2 2 0 1 1 2.8 1.900c-.5.2-.8.6-.8 1.100v.3M10 13.600v.01" />
  </Icon>
);

export const BlogFilledIcon = () => (
  <Icon>
    <rect x="3" y="2.2" width="14" height="15.6" rx="3" fill="currentColor" stroke="none" />
    <path stroke="var(--page)" d="M7 7h6M7 10h6M7 13h3.5" />
  </Icon>
);
