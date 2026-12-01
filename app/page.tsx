import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Suite from "@/components/Suite";
import ProductExplorer from "@/components/ProductExplorer";
import Principles from "@/components/Principles";
import Roadmap from "@/components/Roadmap";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Suite />
        <ProductExplorer />
        <Principles />
        <Roadmap />
      </main>
      <Footer />
    </>
  );
}
