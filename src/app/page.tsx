import { Preloader } from "@/components/layout/Preloader";
import { Footer } from "@/components/layout/Footer";
import { Hero } from "@/components/Hero/Hero";
import { ProjectsShowcase } from "@/components/projects/ProjectsShowcase";
import { Experience } from "@/components/sections/Experience";
import { Skills } from "@/components/sections/Skills";
import { Testimonials } from "@/components/Testimonials/Testimonials";
import { Process } from "@/components/sections/Process";
import { Contact } from "@/components/sections/Contact";

export default function HomePage() {
  return (
    <>
      <Preloader />
      <main id="main-content" tabIndex={-1} className="outline-none">
        <Hero />
        <ProjectsShowcase />
        <Experience />
        <Skills />
        <Testimonials />
        <Process />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
