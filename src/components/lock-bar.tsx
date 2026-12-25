import { Credit } from "./credit";
import { LinkButton } from "./link-button";
import styles from "./lock-bar.module.css";

/** The credit, then Lock Photos and Videos floating at the bottom of the screen. Goes last on a page. */
export function LockBar() {
  return (
    <>
      <Credit />
      <div className={styles.bar}>
        <LinkButton href="/" variant="filled">
          Lock Photos and Videos
        </LinkButton>
      </div>
    </>
  );
}
