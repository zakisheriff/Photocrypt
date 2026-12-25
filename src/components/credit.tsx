import styles from "./credit.module.css";

/** Thanks the design library the buttons, bars and pop-ups come from. */
export function Credit() {
  return (
    <p className={styles.credit}>
      Built with <a href="https://liquidglass.theatom.lk">Liquid Glass by The Atom</a>
    </p>
  );
}
