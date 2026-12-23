const MESSAGES: Record<string, string> = {
  UNREADABLE:
    "This browser can't open this file. Convert it to JPEG, PNG or MP4 and add it again.",
  TOO_LONG: "Videos can be up to 1 minute long and 200 MB. Trim it and add it again.",
  NO_VIDEO: "This browser can't lock videos. Update it, or use Chrome or Safari.",
  NOT_SECURE: "Locking needs a secure page. Open this site with https and try again.",
  NO_PASSWORD:
    "Passwords are forgotten when the page closes. Add this file again to lock it.",
  NOT_LOCKED:
    "No locked photo or video was found here. The copy may be cropped, too small, or not from Photocrypt.",
  WRONG_PASSWORD: "That password doesn't open this file. Check it and try again.",
  MISSING: "The original is no longer saved in this browser. Add it again.",
};

export function explainProblem(problem?: string): string {
  return (
    MESSAGES[problem ?? ""] ??
    "Your device ran out of memory. Close other tabs or use a smaller file, then try again."
  );
}
