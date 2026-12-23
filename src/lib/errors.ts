const MESSAGES: Record<string, string> = {
  UNREADABLE:
    "This browser can't open this file. Convert it to JPEG or PNG and add it again.",
  NOT_SECURE: "Locking needs a secure page. Open this site with https and try again.",
  NO_PASSWORD:
    "Passwords are forgotten when the page closes. Add this photo again to lock it.",
  NOT_LOCKED:
    "There is no locked photo in this file. Apps that shrink photos remove it, so ask for the photo to be sent as a file.",
  WRONG_PASSWORD: "That password doesn't open this photo. Check it and try again.",
  MISSING: "The original photo is no longer saved in this browser. Add it again.",
};

export function explainProblem(problem?: string): string {
  return (
    MESSAGES[problem ?? ""] ??
    "Your device ran out of memory. Close other tabs or use a smaller photo, then try again."
  );
}
