"use client";

import { useState } from "react";
import {
  Filter,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

export default function SidebarFilter({
  categories = [],
  selectedCategory = "",
  loading = false,
  onApplyCategory,
}) {
  const [pendingCategory, setPendingCategory] = useState(selectedCategory);

  const [price, setPrice] = useState(500);

  const [rating, setRating] = useState(4);

  const [stock, setStock] = useState(true);

  const [openCategory, setOpenCategory] = useState(true);
  const [openPrice, setOpenPrice] = useState(true);
  const [openRating, setOpenRating] = useState(true);
  const [openStock, setOpenStock] = useState(true);

  const toggleCategory = (slug) => {
    setPendingCategory((current) => (current === slug ? "" : slug));
  };

  const resetFilters = () => {
    setPendingCategory("");
    setPrice(500);
    setRating(4);
    setStock(true);
    onApplyCategory?.("");
  };

  return (
    <aside className="bg-white rounded-3xl border border-gray-200 shadow-sm p-6 md:sticky md:top-28">

      {/* Header */}

      <div className="flex items-center justify-between mb-8">

        <div className="flex items-center gap-3">

          <Filter className="text-green-600" />

          <h2 className="text-xl font-bold">
            Filters
          </h2>

        </div>

        <button
          onClick={resetFilters}
          className="text-green-600 hover:text-green-700 transition"
        >
          <RotateCcw size={20} />
        </button>

      </div>

      {/* Categories */}

      <div className="border-b pb-6">

        <button
          onClick={() => setOpenCategory(!openCategory)}
          className="flex justify-between items-center w-full font-semibold"
        >
          Categories

          {openCategory ? (
            <ChevronUp />
          ) : (
            <ChevronDown />
          )}

        </button>

        {openCategory && (
          <div className="mt-5 space-y-4">
            {loading ? (
              [1, 2, 3, 4].map((item) => (
                <div key={item} className="flex animate-pulse items-center gap-3">
                  <span className="h-4 w-4 rounded bg-gray-200" />
                  <span className="h-4 flex-1 rounded bg-gray-100" />
                </div>
              ))
            ) : categories.length ? (
              categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-3"
                >
                  <input
                    type="checkbox"
                    checked={pendingCategory === category.slug}
                    onChange={() => toggleCategory(category.slug)}
                    className="h-4 w-4 accent-green-600"
                  />
                  <span className="text-gray-700">{category.name}</span>
                </label>
              ))
            ) : (
              <p className="text-sm text-gray-500">No categories available.</p>
            )}
          </div>
        )}

      </div>

      {/* Price */}

      <div className="border-b py-6">

        <button
          onClick={() => setOpenPrice(!openPrice)}
          className="flex justify-between items-center w-full font-semibold"
        >
          Price Range

          {openPrice ? (
            <ChevronUp />
          ) : (
            <ChevronDown />
          )}

        </button>

        {openPrice && (

          <div className="mt-6">

            <input
              type="range"
              min="0"
              max="500"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full accent-green-600"
            />

            <div className="flex justify-between text-sm text-gray-500 mt-3">

              <span>₹0</span>

              <span className="font-semibold text-green-600">
                ₹{price}
              </span>

            </div>

          </div>

        )}

      </div>

      {/* Rating */}

      <div className="border-b py-6">

        <button
          onClick={() => setOpenRating(!openRating)}
          className="flex justify-between items-center w-full font-semibold"
        >
          Rating

          {openRating ? (
            <ChevronUp />
          ) : (
            <ChevronDown />
          )}

        </button>

        {openRating && (

          <div className="space-y-3 mt-5">

            {[5,4,3].map((item)=>(

              <label
                key={item}
                className="flex items-center gap-3 cursor-pointer"
              >

                <input
                  type="radio"
                  checked={rating===item}
                  onChange={()=>setRating(item)}
                />

                ⭐ {item} & Above

              </label>

            ))}

          </div>

        )}

      </div>

      {/* Stock */}

      <div className="py-6">

        <button
          onClick={() => setOpenStock(!openStock)}
          className="flex justify-between items-center w-full font-semibold"
        >
          Availability

          {openStock ? (
            <ChevronUp />
          ) : (
            <ChevronDown />
          )}

        </button>

        {openStock && (

          <label className="flex items-center gap-3 mt-5">

            <input
              type="checkbox"
              checked={stock}
              onChange={() => setStock(!stock)}
              className="accent-green-600"
            />

            In Stock Only

          </label>

        )}

      </div>

      {/* Apply */}

      <button
        onClick={() => onApplyCategory?.(pendingCategory)}
        className="w-full mt-6 bg-green-600 hover:bg-green-700 text-white rounded-2xl py-4 font-semibold transition-all"
      >
        Apply Filters
      </button>

    </aside>
  );
}