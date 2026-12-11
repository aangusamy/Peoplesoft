import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import { ReelLink } from "@/components/WatchOverviewButton";
import Showcase from "@/components/Showcase";
import Trust from "@/components/Trust";
import Roadmap from "@/components/Roadmap";
import People from "@/components/People";
import Faq from "@/components/Faq";
import Resources from "@/components/Resources";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main id="main">
        <ReelLink />
        <Hero />
        <Showcase />
        <Trust />
        <People />
        <Roadmap />
        <Faq />
        <Resources />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
