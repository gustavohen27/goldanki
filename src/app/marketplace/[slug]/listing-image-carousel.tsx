"use client";

import { useState } from "react";

type ListingGalleryImage = { url: string; alt: string };

export default function ListingImageCarousel({ images }: { images: ListingGalleryImage[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  if (!images.length) return null;

  function showPrevious() {
    setActiveIndex((current) => (current - 1 + images.length) % images.length);
  }

  function showNext() {
    setActiveIndex((current) => (current + 1) % images.length);
  }

  return (
    <div className="listing-image-carousel" aria-label="Listing photos">
      <img src={images[activeIndex].url} alt={images[activeIndex].alt} />
      {images.length > 1 && (
        <>
          <button className="listing-gallery-arrow listing-gallery-arrow-prev" type="button" onClick={showPrevious} aria-label="Previous image">‹</button>
          <button className="listing-gallery-arrow listing-gallery-arrow-next" type="button" onClick={showNext} aria-label="Next image">›</button>
          <div className="listing-gallery-indicator" aria-live="polite">{activeIndex + 1} / {images.length}</div>
        </>
      )}
    </div>
  );
}
