const MESSAGES: Record<string, string> = {
  UNREADABLE:
    "This browser can't open this file. Convert it to JPEG or PNG and add it again.",
  NOT_SECURE: "Locking needs a secure page. Open this site with https and try again.",
  NO_PASSWORD:
    "Passwords are forgotten when the page closes. Add this photo again to lock it.",
  NOT_LOCKED:
    "No locked photo was found here. The copy may be cropped, too small, or not from Photocrypt.",
  WRONG_PASSWORD: "That password doesn't open this photo. Check it and try again.",
  MISSING: "The original photo is no longer saved in this browser. Add it again.",
};

export function explainProblem(problem?: string): string {
  return (
    MESSAGES[problem ?? ""] ??
    "Your device ran out of memory. Close other tabs or use a smaller photo, then try again."
  );
}
