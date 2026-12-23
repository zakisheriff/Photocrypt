import { LinkButton } from "./link-button";
import styles from "./lock-bar.module.css";

/** Lock a Photo, floating at the bottom of the screen. Goes last on a page. */
export function LockBar() {
  return (
    <div className={styles.bar}>
      <LinkButton href="/" variant="filled">
        Lock a Photo
      </LinkButton>
    </div>
  );
}
