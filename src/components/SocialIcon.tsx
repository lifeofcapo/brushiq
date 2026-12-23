import type { SocialLinkName } from "@/lib/consts";

const SHARED_PROPS = {
  width: 20,
  height: 20,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  "aria-hidden": true,
};

function Instagram() {
  return (
    <svg {...SHARED_PROPS}>
      <rect
        x="3"
        y="3"
        width="18"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="17.2" cy="6.8" r="1" fill="currentColor" />
    </svg>
  );
}

function Threads() {
  return (
    <svg {...SHARED_PROPS}>
      <path
        d="M12 21c-5 0-7.5-3-7.5-9S7 3 12 3s7 2.6 7.3 6.4c.2 2.6-.9 4.2-3 4.2-1.6 0-2.6-.9-2.7-2.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M9.3 13.2c0-1.6 1.4-2.6 3.2-2.6 2.2 0 3.6 1.1 3.6 2.9 0 2.1-1.8 3.4-4.1 3.4-1.9 0-3.1-.9-3.1-2.3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function YouTube() {
  return (
    <svg {...SHARED_PROPS}>
      <rect
        x="2.5"
        y="6"
        width="19"
        height="12"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.6"
      />
      <path d="M10.3 9.5v5l4.4-2.5-4.4-2.5Z" fill="currentColor" />
    </svg>
  );
}

function Pinterest() {
  return (
    <svg {...SHARED_PROPS}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M9.5 18c.6-2 1.2-4.3 1.9-7a2.6 2.6 0 0 1-.2-1.1c0-1 .6-1.8 1.4-1.8.6 0 1 .5 1 1.1 0 .7-.4 1.7-.7 2.6-.2.8.4 1.4 1.1 1.4 1.4 0 2.4-1.7 2.4-3.9 0-1.6-1.1-2.9-3.2-2.9-2.3 0-3.7 1.7-3.7 3.5 0 .6.2 1.1.5 1.4.1.1.1.2.1.3l-.2.9c0 .2-.2.2-.4.1-1-.4-1.5-1.6-1.5-2.9 0-2.2 1.9-4.7 5.4-4.7 2.9 0 4.8 2 4.8 4.2 0 2.9-1.5 5.1-3.8 5.1-.8 0-1.5-.4-1.8-.9l-.5 2c-.2.7-.6 1.5-.9 2"
        fill="currentColor"
      />
    </svg>
  );
}

function XTwitter() {
  return (
    <svg {...SHARED_PROPS}>
      <path
        d="M5 4h3.8l4 5.4L17.2 4H19l-6 7.2L19.4 20h-3.8l-4.3-5.8L5.8 20H4l6.3-7.6L5 4Z"
        fill="currentColor"
      />
    </svg>
  );
}

function TikTok() {
  return (
    <svg {...SHARED_PROPS}>
      <path
        d="M14 3v10.8a2.6 2.6 0 1 1-2.6-2.6c.2 0 .4 0 .6.1"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 3c.3 2.1 1.8 3.7 4 3.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Facebook() {
  return (
    <svg {...SHARED_PROPS}>
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M13.5 20v-6.2h2l.3-2.4h-2.3V9.9c0-.7.2-1.2 1.2-1.2h1.3V6.5c-.2 0-1-.1-1.9-.1-1.9 0-3.1 1.1-3.1 3.2v1.8H9v2.4h2v6.2"
        fill="currentColor"
      />
    </svg>
  );
}

const ICONS: Record<SocialLinkName, () => React.JSX.Element> = {
  Instagram,
  Threads,
  YouTube,
  Pinterest,
  X: XTwitter,
  TikTok,
  Facebook,
};

export default function SocialIcon({ name }: { name: SocialLinkName }) {
  const IconComponent = ICONS[name];
  return <IconComponent />;
}
