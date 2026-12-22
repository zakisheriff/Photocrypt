import styles from "./logo.module.css";

export function Logo({ size }: { size: number }) {
  const file = size > 64 ? "/logo.png" : "/logo-small.png";
  return (
    <span
      className={styles.logo}
      style={{ width: size, height: size, ["--logo" as string]: `url(${file})` }}
      aria-hidden="true"
    />
  );
}
