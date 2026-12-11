import type { Metadata } from "next";
import { AwayFromWork } from "@/components/AwayFromWork";
import { Masthead } from "@/components/Masthead";
import { Contact, Footer, HowIWork } from "@/components/Sections";
import { Work } from "@/components/Work";
import { WorkOrderDesk } from "@/components/WorkOrderDesk";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="wrap">
      <Masthead />
      <main>
        <WorkOrderDesk />
        <Work />
        <HowIWork />
        <AwayFromWork />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
