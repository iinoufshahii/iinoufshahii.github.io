/**
 * Typed entry points for the vendored React Bits components (plain .jsx from the registry).
 * TypeScript would otherwise infer their props from default values, which is too strict.
 */
import type { ComponentType, CSSProperties, ReactNode } from "react";
import GradientASCIIJs from "./GradientASCII";
import LogoLoopJs from "./LogoLoop";
import OrbitImagesJs from "./OrbitImages";
import PrismJs from "./Prism";
import ProfileCardJs from "./ProfileCard";

export type FolderItem = { title?: string; description?: string; image?: string; alt?: string; content?: ReactNode };
export type FolderProps = {
  items?: FolderItem[];
  label?: string;
  mode?: "flap" | "book";
  variant?: string;
  color?: string;
  paperColor?: string;
  tabPosition?: "left" | "center" | "right";
  layout?: "spread" | "row" | string;
  size?: number;
  openOn?: "click" | "hover";
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  onItemClick?: (item: FolderItem, index: number) => void;
  zoomOnClick?: boolean;
  theme?: "dark" | "light";
  className?: string;
};

export type GradientASCIIProps = {
  colors?: string[];
  shape?: string;
  characters?: string;
  cellSize?: number;
  density?: number;
  speed?: number;
  className?: string;
  style?: CSSProperties;
  [key: string]: unknown;
};

export type LogoItem = { node?: ReactNode; src?: string; alt?: string; title?: string; href?: string; hoverColor?: string };
export type LogoLoopProps = {
  logos: LogoItem[];
  speed?: number;
  direction?: "left" | "right" | "up" | "down";
  logoHeight?: number;
  gap?: number;
  hoverSpeed?: number;
  scaleOnHover?: boolean;
  labels?: "none" | "inline" | "below" | "hover";
  muted?: number;
  layout?: "line" | "wave" | "arc" | "orbit";
  ariaLabel?: string;
  className?: string;
  [key: string]: unknown;
};

export type OrbitImagesProps = {
  images: (string | { src: string; alt?: string })[];
  shape?: string;
  radiusX?: number;
  radiusY?: number;
  radius?: number;
  rotation?: number;
  itemSize?: number;
  duration?: number;
  depth?: number;
  itemRadius?: number;
  shadow?: number;
  hoverScale?: number;
  showPath?: boolean;
  pathColor?: string;
  pathDash?: number;
  onItemClick?: (index: number, src: string) => void;
  centerContent?: ReactNode;
  className?: string;
  [key: string]: unknown;
};

export type LanyardProps = {
  frontImage: string;
  backImage?: string;
  orientation?: "portrait" | "landscape";
  finish?: string;
  strapColor?: string;
  metal?: string;
  size?: number;
  className?: string;
  [key: string]: unknown;
};

export const GradientASCII = GradientASCIIJs as unknown as ComponentType<GradientASCIIProps>;
export const LogoLoop = LogoLoopJs as unknown as ComponentType<LogoLoopProps>;
export const OrbitImages = OrbitImagesJs as unknown as ComponentType<OrbitImagesProps>;

export type PrismProps = {
  height?: number;
  baseWidth?: number;
  animationType?: "rotate" | "3drotate" | "hover" | "static";
  glow?: number;
  offset?: { x?: number; y?: number };
  noise?: number;
  scale?: number;
  hueShift?: number;
  colorFrequency?: number;
  colors?: string[];
  saturation?: number;
  timeScale?: number;
  interactive?: boolean;
  hoverStrength?: number;
  inertia?: number;
  intro?: boolean;
  resolution?: number;
  lightMode?: boolean;
  dpr?: number;
  className?: string;
  style?: CSSProperties;
};

export type ProfileCardProps = {
  avatarUrl: string;
  iconUrl?: string;
  miniAvatarUrl?: string;
  name?: string;
  title?: string;
  handle?: string;
  status?: string;
  statusColor?: string;
  contactText?: string;
  showUserInfo?: boolean;
  onContactClick?: () => void;
  theme?: "dark" | "light";
  backdropColor?: string;
  radius?: number;
  holo?: number;
  glare?: number;
  enableTilt?: boolean;
  tiltStrength?: number;
  parallax?: number;
  enableMobileTilt?: boolean;
  mobileTiltSensitivity?: number;
  intro?: boolean;
  className?: string;
};

export const Prism = PrismJs as unknown as ComponentType<PrismProps>;
export const ProfileCard = ProfileCardJs as unknown as ComponentType<ProfileCardProps>;
