
import React from "react";
import clsx from "clsx";

type TextSize = "xs" | "sm" | "base" | "lg" | "xl" | "2xl" | "3xl";

type TextWeight = "normal" | "medium" | "semibold" | "bold";

interface TextProps {
  children: React.ReactNode;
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

const Text = ({
  children,
  size = "base",
  weight = "normal",
  className,
}: TextProps) => {
  return (
    <p
      className={clsx(
        "font-[Georgia,'Times_New_Roman',serif]",
        sizeStyles[size],
        weightStyles[weight],
        className
      )}
    >
      {children}
    </p>
  );
};

export default Text;
