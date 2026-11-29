import { ClosedWorkOrders } from "@/components/ClosedWorkOrders";
import { Masthead } from "@/components/Masthead";
import { Contact, Footer, HowIWork, OpenWorkOrders } from "@/components/Sections";
import { WorkOrderDesk } from "@/components/WorkOrderDesk";

export default function Home() {
  return (
    <div className="wrap">
      <Masthead />
      <main>
        <WorkOrderDesk />
        <ClosedWorkOrders />
        <OpenWorkOrders />
        <HowIWork />
        <Contact />
      </main>
      <Footer />
    </div>
  );
}
