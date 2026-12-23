"use client";

import { useCallback } from "react";
import { isVideo } from "@/lib/names";

type Props = { file: Blob; alt: string; controls?: boolean; onError?: () => void };

/** A photo or video from this device. */
export function Preview({ file, alt, controls, onError }: Props) {
  // Setting the address with the element keeps it valid for as long as it is shown.
  const show = useCallback(
    (element: HTMLImageElement | HTMLVideoElement | null) => {
      if (!element) return;
      const url = URL.createObjectURL(file);
      // Phones show nothing until a video plays, unless they are sent to a moment in it.
      element.src = isVideo(file.type) ? `${url}#t=0.1` : url;
      return () => URL.revokeObjectURL(url);
    },
    [file],
  );
  if (isVideo(file.type)) {
    return (
      <video
        ref={show}
        aria-label={alt}
        controls={controls}
        muted={!controls}
        playsInline
        preload="metadata"
        onLoadedMetadata={({ currentTarget: video }) =>
          video.style.setProperty("--shape", String(video.videoWidth / video.videoHeight))
        }
      />
    );
  }
  // eslint-disable-next-line @next/next/no-img-element -- local file, nothing to optimize
  return <img ref={show} alt={alt} onError={onError} />;
}
