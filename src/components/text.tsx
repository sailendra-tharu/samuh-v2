import React from "react";
import clsx from "clsx";

type TextSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl";

type TextWeight = "normal" | "medium" | "semibold" | "bold";

type TextElement = "p" | "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "span";

interface TextProps {
  children: React.ReactNode;
  as?: TextElement;
  size?: TextSize;
  weight?: TextWeight;
  className?: string;
}

const sizeStyles: Record<TextSize, string> = {
  xs: "text-xs",
  sm: "text-sm",
  base: "text-base",
  lg: "text-lg",
  xl: "text-xl",
  "2xl": "text-2xl",
  "3xl": "text-3xl",
};

const weightStyles: Record<TextWeight, string> = {
  normal: "font-normal",
  medium: "font-medium",
  semibold: "font-semibold",
  bold: "font-bold",
};

const Text = ({ children, as: Element = "p", size = "base", weight = "normal", className }: TextProps) => {
  return (
    <Element
      className={clsx(
        sizeStyles[size],
        weightStyles[weight],
        className,
      )}
    >
      {children}
    </Element>
  );
};

export default Text;
