import type { ComponentProps } from "react";
import styles from "./icon-button.module.css";

type Props = Omit<ComponentProps<"button">, "aria-label"> & { label: string };

/** A button that shows only an icon, with its name as a tooltip. */
export function IconButton({ label, className = "", ...props }: Props) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`${styles.button} ${className}`}
      {...props}
    />
  );
}
