"use client";

import { useRef } from "react";
import { updateSellerMedia } from "../actions";

type Props = {
  kind: "avatar" | "banner";
  imageUrl: string | null;
  initial: string;
  editable: boolean;
};

export default function SellerProfileMedia({ kind, imageUrl, initial, editable }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const isBanner = kind === "banner";

  return (
    <form action={updateSellerMedia} className={"seller-media-form " + (isBanner ? "seller-media-banner" : "seller-media-avatar")}>
      <input type="hidden" name="image_kind" value={kind} />
      {imageUrl ? <img src={imageUrl} alt={isBanner ? "Profile banner" : "Profile photo"} /> : isBanner ? <span>GOLDANKI</span> : <span className="seller-media-placeholder">{initial}</span>}
      {editable && (
        <>
          <input
            ref={inputRef}
            className="seller-media-input"
            type="file"
            name="image"
            accept="image/jpeg,image/png,image/webp"
            aria-label={isBanner ? "Choose profile banner" : "Choose profile photo"}
            onChange={(event) => event.currentTarget.form?.requestSubmit()}
          />
          <button className="seller-media-edit" type="button" aria-label={isBanner ? "Change profile banner" : "Change profile photo"} title={isBanner ? "Change banner" : "Change photo"} onClick={() => inputRef.current?.click()}>
            ◉
          </button>
        </>
      )}
    </form>
  );
}
