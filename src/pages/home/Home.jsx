
import heroImage from "../../assets/hero.png";
import waveImage from "../../assets/wave.png";

import Categories from "../../components/Home/Categories";
import BestSellers from "../../components/Home/BestSellers";
import SiteFrame from "../../components/SiteFrame";

export default function Home() {
  return (
    <main className="w-full bg-[#491225]">

      {/* Full-width Hero */}
      <section
        id="home-hero"
        className="sticky top-[85px] z-0 w-full md:top-[135px]"
      >

        {/* Hero Image */}
        <div className="relative w-full h-[580px] md:h-[680px] lg:h-[760px] overflow-hidden bg-[#350B19]">

          <img
            src={heroImage}
            alt="VÉLUNE luxury jewellery"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: "center 85%" }}
          />

        </div>

      </section>

      {/* Wave scrolls with the content above the sticky hero */}
      <div className="pointer-events-none relative z-20 h-0">
        <img
          id="home-hero-wave"
          src={waveImage}
          alt=""
          aria-hidden="true"
          className="absolute left-0 top-[-7px] w-full h-[25px] md:top-[-22px] md:h-[40px] object-fill"
        />
      </div>

      {/* Complete Burgundy Frame */}
      <div className="relative z-10">
        <SiteFrame>
          <Categories />
          <BestSellers />
        </SiteFrame>
      </div>

    </main>
  );
}
