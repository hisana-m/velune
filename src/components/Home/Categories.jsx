
import { Link } from "react-router-dom";

const categories = [
  {
    name: "Necklaces",
    slug: "necklaces",
    image: "/images/categories/necklaces.jpg",
  },
  {
    name: "Earrings",
    slug: "earrings",
    image: "/images/categories/earrings.jpg",
  },
  {
    name: "Rings",
    slug: "rings",
    image: "/images/categories/rings.jpg",
  },
  {
    name: "Bracelets",
    slug: "bracelets",
    image: "/images/categories/bracelets.jpg",
  },
];

export default function Categories() {
  return (
    <section className="w-full bg-[#F5E8D5] px-5 md:px-10 lg:px-14 pt-16 md:pt-20 pb-16 md:pb-20">
      <div className="max-w-[1200px] mx-auto">

        {/* Heading */}
        <div className="mb-8 md:mb-10">
          <p className="text-[9px] md:text-[10px] tracking-[4px] text-[#8B7276] uppercase mb-3">
            Shop By
          </p>

          <h2 className="font-serif text-4xl md:text-5xl text-[#491225]">
            Categories
          </h2>
        </div>

        {/* Category Cards */}
        <div className="grid grid-cols-2 items-center gap-4 py-3 sm:gap-5 lg:grid-cols-4 lg:gap-7">

          {categories.map((category, index) => (
            <Link
              to={`/collections?category=${category.slug}`}
              key={category.slug}
              className={`group relative block min-w-0 overflow-hidden rounded-[22px] border border-[#491225]/15 bg-[#491225] shadow-sm transition-all duration-700 hover:z-10 hover:-translate-y-3 hover:rotate-0 hover:scale-[1.04] hover:shadow-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#491225] ${
                index === 0
                  ? "lg:-rotate-[4deg]"
                  : index === 1
                    ? "lg:-rotate-[1deg]"
                    : index === 2
                      ? "lg:rotate-[1deg]"
                      : "lg:rotate-[4deg]"
              }`}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#491225]">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#491225]/70 via-[#491225]/30 to-transparent transition-opacity duration-500 group-hover:opacity-40" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 text-[#FEF7F2] sm:p-5">
                  <h3 className="font-serif text-lg sm:text-xl md:text-2xl">
                    {category.name}
                  </h3>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/60 text-lg transition-all duration-300 group-hover:translate-x-1 group-hover:bg-[#F5E8D5] group-hover:text-[#491225]">
                    →
                  </span>
                </div>
              </div>
            </Link>
          ))}

        </div>
      </div>
    </section>
  );
}
