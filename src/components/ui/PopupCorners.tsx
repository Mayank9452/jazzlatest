import React from "react";

interface PopupCornersProps {
  className?: string;
}

export const PopupCorners: React.FC<PopupCornersProps> = ({ className = "" }) => (
  <>
    <div
      className={`absolute top-0 left-0 w-12 h-12 border-t-2 border-l-2 border-[var(--popup-corner)] rounded-tl-[2.5rem] pointer-events-none ${className}`}
    />
    <div
      className={`absolute top-0 right-0 w-12 h-12 border-t-2 border-r-2 border-[var(--popup-corner)] rounded-tr-[2.5rem] pointer-events-none ${className}`}
    />
    <div
      className={`absolute bottom-0 left-0 w-12 h-12 border-b-2 border-l-2 border-[var(--popup-corner)] rounded-bl-[2.5rem] pointer-events-none ${className}`}
    />
    <div
      className={`absolute bottom-0 right-0 w-12 h-12 border-b-2 border-r-2 border-[var(--popup-corner)] rounded-br-[2.5rem] pointer-events-none ${className}`}
    />
  </>
);

export default PopupCorners;
