"use client";

export type AvatarId = "robot" | "sparkles" | "headset" | "cloud" | "cat";

interface AgentAvatarProps {
  avatar?: string | null;
  color?: string | null;
  className?: string;
}

export function AgentAvatar({
  avatar = "robot",
  color = "#2563EB",
  className = "h-6 w-6",
}: AgentAvatarProps) {
  const activeColor = color || "#2563EB";
  const id = (avatar || "robot").toLowerCase();

  switch (id) {
    case "sparkles":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Main sparkle */}
          <path
            d="M12 2C12 7.52285 7.52285 12 2 12C7.52285 12 12 16.4771 12 22C12 16.4771 16.4771 12 22 12C16.4771 12 12 7.52285 12 2Z"
            fill={activeColor}
            fillOpacity="0.18"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Top-right mini sparkle */}
          <path
            d="M19 3C19 4.65685 17.6569 6 16 6C17.6569 6 19 7.34315 19 9C19 7.34315 20.3431 6 22 6C20.3431 6 19 4.65685 19 3Z"
            fill={activeColor}
            stroke={activeColor}
            strokeWidth="1.2"
          />
          {/* Bottom-left mini star dot */}
          <circle cx="5" cy="19" r="1.25" fill={activeColor} />
        </svg>
      );

    case "headset":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Head */}
          <rect
            x="4"
            y="6"
            width="16"
            height="14"
            rx="7"
            fill={activeColor}
            fillOpacity="0.15"
            stroke={activeColor}
            strokeWidth="1.75"
          />
          {/* Headband arch */}
          <path
            d="M3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          {/* Left Earcup */}
          <rect
            x="2"
            y="10"
            width="2.5"
            height="5"
            rx="1.25"
            fill={activeColor}
          />
          {/* Right Earcup */}
          <rect
            x="19.5"
            y="10"
            width="2.5"
            height="5"
            rx="1.25"
            fill={activeColor}
          />
          {/* Eyes */}
          <circle cx="9" cy="12" r="1.25" fill={activeColor} />
          <circle cx="15" cy="12" r="1.25" fill={activeColor} />
          {/* Smile */}
          <path
            d="M10 15C10.6667 15.6667 11.3333 16 12 16C12.6667 16 13.3333 15.6667 14 15"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Mic boom */}
          <path
            d="M20 13V16C20 17.1046 19.1046 18 18 18H16"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <circle cx="15.5" cy="18" r="1" fill={activeColor} />
        </svg>
      );

    case "cloud":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cloud body */}
          <path
            d="M6.5 19C4.01472 19 2 16.9853 2 14.5C2 12.1564 3.79151 10.2313 6.10547 10.0244C6.56891 6.6433 9.47596 4 13 4C17.1421 4 20.5 7.35786 20.5 11.5C20.5 11.7584 20.487 12.0137 20.4615 12.2652C21.3653 12.8711 22 13.8654 22 15C22 17.2091 20.2091 19 18 19H6.5Z"
            fill={activeColor}
            fillOpacity="0.18"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Happy eyes */}
          <path
            d="M8.5 13C8.5 12 9.5 11 10 11C10.5 11 11.5 12 11.5 13"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M14.5 13C14.5 12 15.5 11 16 11C16.5 11 17.5 12 17.5 13"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Cute smile */}
          <path
            d="M11.5 15C12 16 13.5 16 14 15"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Sparkle cheeks */}
          <circle cx="7.5" cy="14.5" r="0.75" fill={activeColor} opacity="0.6" />
          <circle cx="18.5" cy="14.5" r="0.75" fill={activeColor} opacity="0.6" />
        </svg>
      );

    case "cat":
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Cat Head with pointy ears */}
          <path
            d="M4 11V16C4 19.3137 6.68629 22 10 22H14C17.3137 22 20 19.3137 20 16V11L18 4L13.5 8H10.5L6 4L4 11Z"
            fill={activeColor}
            fillOpacity="0.16"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          {/* Inner ears */}
          <path
            d="M6.5 8.5L7.5 6L9 8"
            stroke={activeColor}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M17.5 8.5L16.5 6L15 8"
            stroke={activeColor}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          {/* Happy closed eyes ^ ^ */}
          <path
            d="M7.5 13.5L9 12L10.5 13.5"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 13.5L15 12L16.5 13.5"
            stroke={activeColor}
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Tiny nose & mouth :3 */}
          <path
            d="M12 15V15.5C11.5 16.5 10.5 16.5 10 16.5M12 15.5C12.5 16.5 13.5 16.5 14 16.5"
            stroke={activeColor}
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          {/* Whiskers */}
          <path
            d="M3.5 14H6M3.5 16H6M18 14H20.5M18 16H20.5"
            stroke={activeColor}
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );

    case "robot":
    default:
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          className={className}
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Antenna */}
          <line
            x1="12"
            y1="2"
            x2="12"
            y2="5"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="12" cy="2" r="1.25" fill={activeColor} />
          {/* Head frame */}
          <rect
            x="4"
            y="5"
            width="16"
            height="15"
            rx="5"
            fill={activeColor}
            fillOpacity="0.18"
            stroke={activeColor}
            strokeWidth="1.75"
          />
          {/* Left ear */}
          <rect
            x="2"
            y="10"
            width="2"
            height="5"
            rx="1"
            fill={activeColor}
          />
          {/* Right ear */}
          <rect
            x="20"
            y="10"
            width="2"
            height="5"
            rx="1"
            fill={activeColor}
          />
          {/* Big cute eyes */}
          <circle cx="8.5" cy="11.5" r="1.5" fill={activeColor} />
          <circle cx="15.5" cy="11.5" r="1.5" fill={activeColor} />
          {/* Big happy smile */}
          <path
            d="M9 15C9.8 16.2 11 16.8 12 16.8C13 16.8 14.2 16.2 15 15"
            stroke={activeColor}
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );
  }
}