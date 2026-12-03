
import { Link } from "react-router-dom";
import SiteFrame from "../../components/SiteFrame";

const showcaseItems = [
  {
    title: "Necklaces",
    image: "/images/art of craft.jpg",
    number: "01",
    label: "The Art of Crafting",
  },
  {
    title: "Earrings",
    image: "/images/beauty of detail.jpg",
    number: "02",
    label: "The Beauty of Details",
  },
  {
    image: "/images/gold&diamonds.jpg",
    number: "03",
    label: "Gold & Diamonds",
  },
  {
    title: "Bracelets",
    image: "/images/made your way.jpg",
    number: "04",
    label: "Made Your Way",
  },
  {
    title: "Fine Jewellery",
    image: "/images/timeless design.jpg",
    number: "05",
    label: "Timeless Design",
  },
];

const customOptions = [
  {
    number: "01",
    title: "Choose your gold",
    description:
      "Select the gold colour and purity that reflects your style.",
  },
  {
    number: "02",
    title: "Personal details",
    description:
      "Explore personal touches such as engraving, where available.",
  },
  {
    number: "03",
    title: "Your design",
    description:
      "Share your ideas for a custom design and discuss the possibilities.",
  },
];

export default function About() {
  return (
    <main className="w-full bg-[#F5E8D5] text-[#491225]">
      <SiteFrame>
        <div className="overflow-hidden">

          {/* ================= INTRO ================= */}

          <section className="relative px-6 pb-12 pt-20 md:px-12 md:pb-16 md:pt-28 lg:px-20">

            <div className="mx-auto max-w-7xl">

              <div className="grid gap-8 md:grid-cols-2 md:items-end">

                <div>
                  <p className="mb-5 text-[10px] font-medium uppercase tracking-[4px] text-[#806E6D]">
                    Discover VÉLUNE
                  </p>

                  <h1 className="font-serif text-5xl font-normal leading-[0.95] sm:text-6xl md:text-7xl lg:text-[85px]">
                    Our
                    <span className="block">Jewellery.</span>
                  </h1>
                </div>

                <p className="max-w-lg text-sm leading-7 text-[#491225]/80 md:ml-auto md:pb-2 md:text-base">
                  A collection of thoughtfully designed pieces
                  that celebrate individuality, timeless beauty
                  and the details that make every moment special.
                </p>

              </div>

            </div>

          </section>

          {/* ================= SHOWCASE ================= */}

          <section className="px-4 pb-20 md:px-8 md:pb-28 lg:px-12">

            <div className="mx-auto max-w-[1450px]">

              <div className="relative overflow-hidden border-[8px] border-[#D9BFA5] bg-[#491225] px-5 py-12 text-[#F5E8D5] sm:px-10 sm:py-16 md:px-14 md:py-20 lg:px-16">

                {/* Heading */}
                <div className="grid gap-8 md:grid-cols-12 md:items-center">

                  {/* <div className="md:col-span-3">
                    <p className="max-w-[200px] text-xs leading-6 text-[#F5E8D5]/80">
                      Thoughtfully designed jewellery,
                      crafted to express your style
                      and celebrate your individuality.
                    </p>
                  </div> */}

                  <div className="md:col-span-12 text-center">

                    <h2 className="font-serif text-3xl font-normal leading-none sm:text-4xl md:text-5xl lg:text-6xl">
                      OUR
                      <span className="block sm:inline sm:ml-4">
                          DETAILS
                      </span>
                    </h2>

                  </div>

                </div>

                {/* Cards */}
                <div className="mt-16 flex items-center justify-center gap-3 sm:gap-5 md:mt-20 md:gap-6 lg:gap-8">

                  {showcaseItems.map((item, index) => (
                    <Link
                      to="/collections"
                      key={item.number}
                      className={`group relative shrink-0 overflow-hidden rounded-[22px] border border-[#F5E8D5]/10 transition-all duration-700 hover:-translate-y-5 hover:rotate-0 hover:scale-105
                        ${
                          index === 2
                            ? "w-[44%] rotate-0"
                            : "hidden w-[20%] sm:block"
                        }
                        ${
                          index === 0
                            ? "rotate-[-9deg]"
                            : index === 1
                            ? "rotate-[-5deg]"
                            : index === 3
                            ? "rotate-[5deg]"
                            : index === 4
                            ? "rotate-[9deg]"
                            : ""
                        }
                        ${
                          index === 2
                            ? "sm:w-[22%]"
                            : ""
                        }
                        `}
                    >

                      <div className="relative aspect-[3/4] overflow-hidden">

                        <img
                          src={item.image}
                          alt={item.title}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                        />

                        <div className="absolute inset-0 bg-gradient-to-t from-[#491225]/80 via-[#491225]/10 to-transparent" />

                        {/* Card label */}
                        <div className="absolute bottom-4 left-3 right-3 sm:bottom-6 sm:left-4 sm:right-4">

                          <h3 className="font-serif text-sm font-normal leading-tight sm:text-base md:text-lg">
                            {item.label}
                          </h3>

                        </div>

                      </div>

                    </Link>
                  ))}

                </div>

                {/* Mobile remaining categories */}
                <div className="mt-5 grid grid-cols-2 gap-4 sm:hidden">

                  {showcaseItems
                    .filter((_, index) => index !== 2)
                    .map((item) => (
                      <Link
                        to="/collections"
                        key={item.number}
                        className="group relative overflow-hidden rounded-xl"
                      >

                        <div className="relative aspect-[3/4]">

                          <img
                            src={item.image}
                            alt={item.title || item.label}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                          />

                          <div className="absolute inset-0 bg-gradient-to-t from-[#491225]/80 to-transparent" />

                          <div className="absolute bottom-4 left-3 right-3">
                            <h3 className="text-xs font-medium uppercase tracking-wide text-white">
                              {item.title || item.label}
                            </h3>
                          </div>

                        </div>

                      </Link>
                    ))}

                </div>

                {/* Bottom */}
                <div className="mt-14 flex items-center justify-center">

                  <Link
                    to="/collections"
                    className="group flex items-center gap-3"
                  >

                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F5E8D5]/40 text-lg transition duration-300 group-hover:bg-[#F5E8D5] group-hover:text-[#491225]">
                      ←
                    </span>

                    <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#F5E8D5] bg-[#F5E8D5] text-lg text-[#491225] transition duration-300 group-hover:bg-transparent group-hover:text-[#F5E8D5]">
                      →
                    </span>

                  </Link>

                </div>

              </div>

            </div>

          </section>

          {/* ================= GOLD & DIAMOND ================= */}

          <section className="px-6 pb-24 md:px-12 md:pb-32 lg:px-20">

            <div className="mx-auto max-w-7xl">

              <div className="mb-12 grid gap-6 md:grid-cols-2 md:items-end">

                <div>
                  <p className="mb-5 text-[10px] uppercase tracking-[4px] text-[#806E6D]">
                    Know what you wear
                  </p>

                  <h2 className="font-serif text-4xl font-normal leading-tight sm:text-5xl md:text-6xl">
                    Gold & Diamond
                  </h2>
                </div>

                <p className="max-w-md text-sm leading-7 text-[#491225]/80 md:ml-auto">
                  A little knowledge behind every precious
                  detail makes choosing jewellery even more
                  meaningful.
                </p>

              </div>

              <div className="grid gap-5 md:grid-cols-2">

                {/* GOLD */}
                <div className="bg-[#EBDCC9] p-7 sm:p-10 md:p-12">

                  <h3 className="mt-6 font-serif text-3xl font-normal sm:text-4xl">
                    Understanding gold
                  </h3>

                  <p className="mt-5 text-sm leading-7 text-[#491225]/80">
                    Karat indicates how much pure gold an
                    alloy contains. Higher karat gold has
                    more gold, while lower karat gold generally
                    contains more alloy metals.
                  </p>

                  <div className="mt-8 space-y-4">

                    <div className="flex items-center justify-between border-b border-[#491225]/15 pb-4">
                      <span className="font-medium">24K</span>
                      <span className="text-sm text-[#806E6D]">
                        99.9% — Pure gold
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-[#491225]/15 pb-4">
                      <span className="font-medium">22K</span>
                      <span className="text-sm text-[#806E6D]">
                        91.6% — Gold
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-b border-[#491225]/15 pb-4">
                      <span className="font-medium">18K</span>
                      <span className="text-sm text-[#806E6D]">
                        75% — Gold
                      </span>
                    </div>

                  </div>

                </div>

                {/* DIAMONDS */}
                <div className="bg-[#491225] p-7 text-[#F5E8D5] sm:p-10 md:p-12">

                  <h3 className="mt-6 font-serif text-3xl font-normal sm:text-4xl">
                    The 4Cs
                  </h3>

                  <p className="mt-5 text-sm leading-7 text-[#F5E8D5]/80">
                    Four characteristics help describe and
                    assess a diamond's quality and appearance.
                  </p>

                  <div className="mt-8 grid grid-cols-2 gap-5">

                    <div className="border-t border-[#F5E8D5]/20 pt-4">
                      <h4 className="font-medium">Cut</h4>
                      <p className="mt-2 text-xs leading-6 text-[#F5E8D5]/70">
                        Influences how a diamond reflects light.
                      </p>
                    </div>

                    <div className="border-t border-[#F5E8D5]/20 pt-4">
                      <h4 className="font-medium">Colour</h4>
                      <p className="mt-2 text-xs leading-6 text-[#F5E8D5]/70">
                        Describes the diamond's colourlessness.
                      </p>
                    </div>

                    <div className="border-t border-[#F5E8D5]/20 pt-4">
                      <h4 className="font-medium">Clarity</h4>
                      <p className="mt-2 text-xs leading-6 text-[#F5E8D5]/70">
                        Refers to natural inclusions and blemishes.
                      </p>
                    </div>

                    <div className="border-t border-[#F5E8D5]/20 pt-4">
                      <h4 className="font-medium">Carat</h4>
                      <p className="mt-2 text-xs leading-6 text-[#F5E8D5]/70">
                        Measures the diamond's weight.
                      </p>
                    </div>

                  </div>

                </div>

              </div>

            </div>

          </section>

          {/* ================= CUSTOMIZATION ================= */}

          <section className="bg-[#EBDCC9] px-6 py-24 md:px-12 md:py-32 lg:px-20">

            <div className="mx-auto max-w-7xl">

              <div className="grid gap-10 md:grid-cols-12 md:items-start">

                {/* Heading */}
                <div className="md:col-span-5">

                  <p className="mb-5 text-[10px] uppercase tracking-[4px] text-[#806E6D]">
                    Make it yours
                  </p>

                  <h2 className="font-serif text-5xl font-normal leading-[0.95] sm:text-6xl md:text-7xl">
                    Made
                    <span className="block">for you.</span>
                  </h2>

                  <p className="mt-7 max-w-sm text-sm leading-7 text-[#491225]/80">
                    Your jewellery can be as personal as your
                    story. Explore custom details and create
                    something that feels uniquely yours.
                  </p>

                  <Link
                    to="/contact"
                    className="mt-8 inline-flex items-center gap-3 border border-[#491225] px-7 py-4 text-[10px] font-medium uppercase tracking-[2px] transition duration-300 hover:bg-[#491225] hover:text-[#F5E8D5]"
                  >
                    Discuss your design
                    <span>→</span>
                  </Link>

                </div>

                {/* Options */}
                <div className="md:col-span-7">

                  <div className="border-t border-[#491225]/20">

                    {customOptions.map((item) => (
                      <div
                        key={item.number}
                        className="grid grid-cols-[55px_1fr] gap-4 border-b border-[#491225]/20 py-7 sm:grid-cols-[70px_1fr] sm:py-9"
                      >

                        <span className="text-xs text-[#806E6D]">
                          {item.number}
                        </span>

                        <div>

                          <h3 className="font-serif text-xl font-normal sm:text-2xl">
                            {item.title}
                          </h3>

                          <p className="mt-3 max-w-md text-sm leading-7 text-[#491225]/75">
                            {item.description}
                          </p>

                        </div>

                      </div>
                    ))}

                  </div>

                </div>

              </div>

            </div>

          </section>

          {/* ================= CRAFTSMANSHIP ================= */}

          <section className="px-6 py-24 md:px-12 md:py-32 lg:px-20">

            <div className="mx-auto max-w-7xl">

              <div className="grid gap-10 md:grid-cols-2 md:items-center">

                {/* Craft image */}
                <div className="relative overflow-hidden">

                  <img
                    src="/images/about-jwellery.jpg"
                    alt="Jewellery craftsmanship"
                    className="h-[380px] w-full object-cover sm:h-[500px]"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#491225]/40 to-transparent" />

                </div>

                {/* Craft text */}
                <div className="md:pl-12">

                  <p className="mb-5 text-[10px] uppercase tracking-[4px] text-[#806E6D]">
                    04 / Craftsmanship
                  </p>

                  <h2 className="font-serif text-4xl font-normal leading-tight sm:text-5xl md:text-6xl">
                    Crafted
                    <span className="block">with care.</span>
                  </h2>

                  <p className="mt-7 text-sm leading-8 text-[#491225]/80">
                    Behind every beautiful piece is a process
                    of careful design, material selection
                    and finishing. We value the details that
                    bring jewellery to life, from its form
                    to the final polish.
                  </p>

                  <p className="mt-5 text-sm leading-8 text-[#491225]/80">
                    Our appreciation for craftsmanship is
                    reflected in jewellery created to be worn,
                    loved and treasured.
                  </p>

                </div>

              </div>

            </div>

          </section>

          {/* ================= ENDING ================= */}

          <section className="bg-[#491225] px-6 py-24 text-[#F5E8D5] md:px-12 md:py-32 lg:px-20">

            <div className="mx-auto max-w-7xl text-center">

              <p className="mb-6 text-[10px] uppercase tracking-[4px] text-[#C4A9AF]">
                VÉLUNE
              </p>

              <h2 className="font-serif text-5xl font-normal leading-tight sm:text-6xl md:text-8xl">
                Wear your
                <span className="block">story.</span>
              </h2>

              <p className="mx-auto mt-7 max-w-md text-sm leading-7 text-[#F5E8D5]/70">
                Discover the jewellery that reflects your
                personality and the moments you treasure.
              </p>

              <Link
                to="/collections"
                className="mt-10 inline-block border border-[#F5E8D5] px-10 py-5 text-[10px] font-medium uppercase tracking-[3px] transition duration-300 hover:bg-[#F5E8D5] hover:text-[#491225]"
              >
                Explore collections
              </Link>

            </div>

          </section>

        </div>
      </SiteFrame>
    </main>
  );
}
