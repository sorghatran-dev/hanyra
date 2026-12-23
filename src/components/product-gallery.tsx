"use client";

import { useState } from "react";

export default function ProductGallery({
  images,
  name,
}: {
  images: { id: string; url: string }[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const current = images[active];

  return (
    <div>
      <div className="aspect-[4/5] bg-muted rounded-2xl overflow-hidden">
        {current ? (
          <img src={current.url} alt={name} className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full grid place-items-center text-sm text-muted-foreground">بدون تصویر</div>
        )}
      </div>
      {images.length > 1 && (
        <div className="flex gap-2 mt-3 overflow-x-auto">
          {images.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActive(index)}
              className={`w-16 h-20 rounded-lg overflow-hidden shrink-0 border-2 ${
                index === active ? "border-primary" : "border-transparent"
              }`}
              aria-label={`تصویر ${index + 1}`}
            >
              <img src={img.url} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
