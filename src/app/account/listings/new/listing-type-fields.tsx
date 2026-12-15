"use client";

import { useState, type ReactNode } from "react";

type Category = { id: string; name: string; slug: string };

const categoryGroups = [
  { slug: "digital-products", title: "Digital products", description: "E-books, files, software and other digital items.", icon: "▧" },
  { slug: "physical-goods", title: "Physical goods", description: "Tangible products that can be delivered or collected.", icon: "□" },
  { slug: "services", title: "Services", description: "Skills, professional work and services.", icon: "✳" },
];

export default function ListingTypeFields({ categories, children, condition, onConditionChange, initialCategoryId = "" }: { categories: Category[]; children: ReactNode; condition: string; onConditionChange: (value: string) => void; initialCategoryId?: string }) {
  const [selectedId, setSelectedId] = useState(initialCategoryId);
  const selected = categories.find((category) => category.id === selectedId);
  const selectedSlug = selected?.slug ?? "";
  const isService = selectedSlug === "services";
  const isPhysical = selectedSlug === "physical-goods";

  return (
    <div className="category-picker">
      <span className="category-picker-label">What are you offering?</span>
      <div className="category-choice-grid" role="group" aria-label="Listing category">
        {categoryGroups.map((group) => {
          const category = categories.find((item) => item.slug === group.slug);
          if (!category) return null;
          const active = selectedId === category.id;
          return (
            <button className={`category-choice${active ? " selected" : ""}`} type="button" key={category.id} aria-pressed={active} onClick={() => setSelectedId(category.id)}>
              <span className="category-choice-icon" aria-hidden="true">{group.icon}</span>
              <strong>{group.title}</strong>
              <small>{group.description}</small>
            </button>
          );
        })}
      </div>
      <input type="hidden" name="category_id" value={selectedId} />
      {children}
      {selectedId && (
        <>
          <input type="hidden" name="kind" value={isService ? "service" : "product"} />
          {!isService && isPhysical && (
            <label>Condition
              <select name="condition" value={condition} onChange={(event) => onConditionChange(event.target.value)}>
                <option value="new">New</option>
                <option value="used">Used</option>
              </select>
            </label>
          )}
        </>
      )}
      {!selectedId && <p className="category-picker-hint">Choose a category to continue.</p>}
    </div>
  );
}
