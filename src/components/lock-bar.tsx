import { LinkButton } from "./link-button";
import styles from "./lock-bar.module.css";

/** Lock Photos and Videos, floating at the bottom of the screen. Goes last on a page. */
export function LockBar() {
  return (
    <div className={styles.bar}>
      <LinkButton href="/" variant="filled">
        Lock Photos and Videos
      </LinkButton>
    </div>
  );
}
