import { AiWork } from "@/components/AiWork";
import { Contact } from "@/components/Contact";
import { Experience } from "@/components/Experience";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Orb } from "@/components/Orb";
import { Projects } from "@/components/Projects";
import { Results } from "@/components/Results";
import { Skills } from "@/components/Skills";

export default function Home() {
  return (
    <>
      <Orb />
      <Header />
      <main id="top">
        <Hero />
        <Results />
        <AiWork />
        <Projects />
        <Skills />
        <Experience />
      </main>
      <Contact />
    </>
  );
}
