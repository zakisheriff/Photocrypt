import type { ReactNode } from "react";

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

export const SearchIcon = () => (
  <Icon>
    <circle cx="9" cy="9" r="5.5" />
    <path d="m13.2 13.2 3.6 3.6" />
  </Icon>
);

export const HistoryIcon = () => (
  <Icon>
    <path d="M3.5 10a6.5 6.5 0 1 0 2-4.7L3.5 7.2" />
    <path d="M3.5 3.7v3.5H7M10 6.8V10l2.3 1.6" />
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

export const MenuIcon = () => (
  <Icon>
    <path d="M3.5 7h13M3.5 13h8" />
  </Icon>
);

export const SidebarIcon = () => (
  <Icon>
    <rect x="2.8" y="3.8" width="14.4" height="12.4" rx="2.6" />
    <path d="M7.8 4v12" />
  </Icon>
);

export const UnlockIcon = () => (
  <Icon>
    <rect x="4" y="9" width="12" height="8" rx="2.2" />
    <path d="M7 9V6.3a3 3 0 0 1 5.8-1.1M10 12.3v1.6" />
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
    <path d="M10 3.5v9M6 8.8l4 3.9 4-3.9M3.8 16.3h12.4" />
  </Icon>
);

export const CompareIcon = () => (
  <Icon>
    <rect x="3" y="4" width="14" height="12" rx="2" />
    <path d="M10 2.5v15" />
  </Icon>
);

export const TrashIcon = () => (
  <Icon>
    <path d="M3.8 5.5h12.4M8 5.5V3.8h4v1.7M5.3 5.5l.7 10.7h8l.7-10.7" />
  </Icon>
);

export const RetryIcon = () => (
  <Icon>
    <path d="M16.5 10a6.5 6.5 0 1 1-2-4.7l2 1.9" />
    <path d="M16.5 3.7v3.5H13" />
  </Icon>
);
