import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { DevActivity } from "@/components/sections/dev-activity";
import { Education } from "@/components/sections/education";
import { Footer } from "@/components/sections/footer";
import { Hero } from "@/components/sections/hero";
import { Intro } from "@/components/ui/intro";
import { OpenSource } from "@/components/sections/open-source";
import { Projects } from "@/components/sections/projects";
import { Skills } from "@/components/sections/skills";
import { Navbar } from "@/components/navbar";
import { SmoothScroll } from "@/components/smooth-scroll";
import { BackToTop } from "@/components/ui/back-to-top";

export default function Home() {
  return (
    <div data-home-page className="min-h-screen bg-maroon">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:inline-flex focus:rounded-full focus:bg-maroon focus:px-5 focus:py-3 focus:text-xs focus:font-bold focus:uppercase focus:tracking-[0.16em] focus:text-gold-bright"
      >
        Skip to content
      </a>

      <div className="relative mx-auto w-full max-w-[1720px] overflow-clip bg-maroon">
        <Intro />
        <SmoothScroll />
        <Navbar />
        <main id="main">
          <Hero />
          <About />
          <Skills />
          <Projects />
          <OpenSource />
          <Education />
          <DevActivity />
          <Contact />
        </main>
        <Footer />
        <BackToTop />
      </div>
    </div>
  );
}
