"use client";

import React from "react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // in ms
  direction?: "up" | "down" | "left" | "right" | "none";
  threshold?: number;
  triggerOnce?: boolean;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className,
  delay = 0,
  direction = "up",
  threshold = 0.1,
  triggerOnce = true,
}) => {
  const [ref, isVisible] = useIntersectionObserver<HTMLDivElement>({
    threshold,
    triggerOnce,
  });

  const getTransform = () => {
    switch (direction) {
      case "up":
        return "translate-y-2.5";
      case "down":
        return "-translate-y-2.5";
      case "left":
        return "translate-y-2.5 sm:translate-x-3 sm:translate-y-0";
      case "right":
        return "translate-y-2.5 sm:-translate-x-3 sm:translate-y-0";
      case "none":
      default:
        return "";
    }
  };

  return (
    <div
      ref={ref}
      style={{ transitionDelay: Math.min(delay, 180) + "ms" }}
      className={twMerge(
        clsx(
          "transition-[opacity,translate] duration-500 ease-raaji",
          !isVisible && "opacity-90",
          !isVisible && getTransform(),
          isVisible && "opacity-100 translate-y-0 translate-x-0",
          "motion-reduce:transition-none motion-reduce:opacity-100 motion-reduce:translate-none",
          className
        )
      )}
    >
      {children}
    </div>
  );
};
