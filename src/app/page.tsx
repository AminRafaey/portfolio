import type { Metadata } from "next";
import { AwayFromWork } from "@/components/AwayFromWork";
import { ClosedWorkOrders } from "@/components/ClosedWorkOrders";
import { Masthead } from "@/components/Masthead";
import { Contact, Footer, HowIWork, OpenWorkOrders } from "@/components/Sections";
import { WorkOrderDesk } from "@/components/WorkOrderDesk";

export const metadata: Metadata = { alternates: { canonical: "/" } };

export default function Home() {
  return (
    <div className="wrap">
      <Masthead />
      <main>
        <WorkOrderDesk />
        <ClosedWorkOrders />
        <OpenWorkOrders />
        <HowIWork />
        <AwayFromWork />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
