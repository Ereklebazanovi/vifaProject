import { useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import foodPhotos from "../../data/galleries/food.json";
import { foodPhoto } from "../../data/marketingMedia";
import { SectionHeading } from "./SectionHeading";
import { WorkLightbox, type WorkSelection } from "./WorkLightbox";

type Language = "ka" | "en";

// Marketing hub and production page since 2026-11-29: every short from the YouTube channel, then every
// photo from the gallery, each in a row that scrolls sideways and opens full size on click.
export function MarketingGallery({ language, shorts }: { language: Language; shorts: readonly string[] }) {
  const ka = language === "ka";
  const [selection, setSelection] = useState<WorkSelection | null>(null);
  const videoLabel = ka ? "ვიდეო" : "Video";

  return <>
    {shorts.length > 0 && (
      <GalleryRow id="marketing-videos-title" title={ka ? "ვიდეოები" : "Videos"} language={language} kind="videos">
        {shorts.map((id, index) => {
          const fallback = foodPhoto(index % 2 ? 12 : 9).srcSm;
          return <li key={id}>
            <button type="button" className="marketing-gallery-item marketing-gallery-video" aria-haspopup="dialog"
              aria-label={`${videoLabel} ${index + 1}`}
              onClick={event => setSelection({ item: { kind: "reel", id, label: `${videoLabel} ${index + 1}` }, trigger: event.currentTarget })}>
              {/* Shorts thumbnails are landscape with the vertical frame in the middle; a 9:16 cover crop shows that
                  frame. Older videos may only have hqdefault. */}
              <img src={`https://i.ytimg.com/vi/${id}/hq720.jpg`} alt="" loading="lazy" decoding="async"
                onError={event => {
                  const image = event.currentTarget;
                  const src = image.getAttribute("src") ?? "";
                  if (src.endsWith("/hq720.jpg")) image.src = `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
                  else if (src !== fallback) image.src = fallback;
                }} />
              <span className="marketing-gallery-play" aria-hidden="true"><Play size={17} fill="currentColor" /></span>
            </button>
          </li>;
        })}
      </GalleryRow>
    )}
    <GalleryRow id="marketing-photos-title" title={ka ? "ფოტოები" : "Photos"} language={language} kind="photos">
      {foodPhotos.map(photo => {
        const label = ka ? photo.altKa : photo.altEn;
        return <li key={photo.src}>
          <button type="button" className="marketing-gallery-item marketing-gallery-photo" aria-haspopup="dialog" aria-label={label}
            onClick={event => setSelection({ item: { kind: "photo", src: photo.src, label }, trigger: event.currentTarget })}>
            <img src={photo.srcSm} alt={label} width={photo.w} height={photo.h} loading="lazy" decoding="async" />
          </button>
        </li>;
      })}
    </GalleryRow>
    {selection && <WorkLightbox selection={selection} language={language} onClose={() => setSelection(null)} />}
  </>;
}

function GalleryRow({ id, title, language, kind, children }: {
  id: string; title: string; language: Language; kind: "videos" | "photos"; children: ReactNode;
}) {
  const ka = language === "ka";
  const row = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => {
    const list = row.current;
    if (list) list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: "smooth" });
  };
  return (
    <section className="it-section it-col marketing-section marketing-gallery" aria-labelledby={id}>
      <div className="marketing-gallery-head">
        <SectionHeading id={id}>{title}</SectionHeading>
        <div className="marketing-gallery-nav">
          <button type="button" aria-label={ka ? "წინა" : "Previous"} onClick={() => scroll(-1)}><ChevronLeft size={18} /></button>
          <button type="button" aria-label={ka ? "შემდეგი" : "Next"} onClick={() => scroll(1)}><ChevronRight size={18} /></button>
        </div>
      </div>
      <ul ref={row} className="marketing-gallery-row" data-kind={kind} role="list">{children}</ul>
    </section>
  );
}
