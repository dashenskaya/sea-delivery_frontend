import { useState } from 'react';

export const DEFAULT_IMAGE = `${import.meta.env.BASE_URL}media/default-route.jpg`;
export const DEFAULT_VIDEO = `${import.meta.env.BASE_URL}media/default-route.mp4`;

export function RouteImage({ src, alt, className }: { src: string | null; alt: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolved = !src || failedSrc === src ? DEFAULT_IMAGE : src;
  return <img className={className} src={resolved} alt={alt} onError={() => {
    if (resolved !== DEFAULT_IMAGE) setFailedSrc(src);
  }} />;
}

export function RouteVideo({ src, poster, title }: { src: string | null; poster: string | null; title: string }) {
  const [videoFailed, setVideoFailed] = useState(false);
  const [posterFailed, setPosterFailed] = useState(false);
  const resolved = !src || videoFailed ? DEFAULT_VIDEO : src;
  const image = !poster || posterFailed ? DEFAULT_IMAGE : poster;
  // Отдельное изображение позволяет обработать ошибку poster: у poster нет onError.
  return <>
    <img className="feed-video" src={image} alt="" onError={() => { if (image !== DEFAULT_IMAGE) setPosterFailed(true); }} />
    <video className="feed-video" key={resolved} src={resolved} poster={image} autoPlay muted loop playsInline
      aria-label={`Видео маршрута ${title}`} onError={() => { if (resolved !== DEFAULT_VIDEO) setVideoFailed(true); }} />
  </>;
}
