import type { ComponentPropsWithoutRef, ElementType, Ref } from "react";
import { cn } from "@/lib/utils";

const containerSizes = {
  sm: "max-w-3xl",
  md: "max-w-5xl",
  lg: "max-w-6xl",
  xl: "max-w-7xl",
  "2xl": "max-w-[1440px]",
  full: "max-w-full",
} as const;

const containerPaddings = {
  none: "px-0",
  sm: "px-4 sm:px-6",
  md: "px-4 sm:px-6 lg:px-8",
  lg: "px-4 sm:px-8 lg:px-12",
} as const;

export type ContainerElement =
  | "div"
  | "section"
  | "main"
  | "header"
  | "footer"
  | "article"
  | "nav";

export type ContainerSize = keyof typeof containerSizes;
export type ContainerPadding = keyof typeof containerPaddings;

export type ContainerProps<T extends ContainerElement = "div"> = {
  as?: T;
  size?: ContainerSize;
  padding?: ContainerPadding;
  ref?: Ref<HTMLElement>;
} & Omit<ComponentPropsWithoutRef<T>, "as" | "size">;

export function Container<T extends ContainerElement = "div">({
  as,
  size = "xl",
  padding = "md",
  className,
  ...props
}: ContainerProps<T>) {
  const Component = (as ?? "div") as ElementType;

  return (
    <Component
      className={cn(
        "mx-auto w-full",
        containerSizes[size],
        containerPaddings[padding],
        className,
      )}
      {...props}
    />
  );
}
