"use client";

import { useState } from "react";

export default function ListingTypeFields() {
  const [kind, setKind] = useState<"product" | "service">("product");

  return (
    <>
      <label>Offer type<select name="kind" required value={kind} onChange={(event) => setKind(event.target.value as "product" | "service")}><option value="product">Product</option><option value="service">Service</option></select></label>
      {kind === "product" && (
        <>
          <label>Product format<select name="product_format" defaultValue="physical"><option value="physical">Physical</option><option value="digital">Digital</option></select></label>
          <label>Condition<select name="condition" defaultValue="new"><option value="new">New</option><option value="used">Used</option></select></label>
        </>
      )}
    </>
  );
}
