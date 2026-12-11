import { facts } from "../../content/facts";
import { openWorkOrders } from "../../content/openWorkOrders";
import { workOrders } from "../../content/workOrders";

/**
 * The shape every provider must return. Ids are enums, so a model that
 * follows the schema can't cite a fact or work order that doesn't exist.
 * The grounding check still verifies everything afterwards.
 */
export function answerJsonSchema() {
  const factIds = facts.map((f) => f.id);
  const workOrderIds = [...workOrders.map((w) => w.id), "none"];
  const openIds = [...openWorkOrders.filter((o) => o.status === "open").map((o) => o.id), "none"];

  const factIdList = { type: "array", items: { type: "string", enum: factIds } };
  const obj = (properties: Record<string, unknown>) => ({
    type: "object",
    additionalProperties: false,
    required: Object.keys(properties),
    properties,
  });

  return obj({
    kind: { type: "string", enum: ["problem", "job_post", "off_topic"] },
    restated: { type: "string" },
    manual_steps: { type: "array", items: { type: "string" } },
    steps: {
      type: "array",
      items: obj({ label: { type: "string" }, text: { type: "string" }, human: { type: "boolean" }, fact_ids: factIdList }),
    },
    ruled_out: {
      type: "array",
      items: obj({ approach: { type: "string" }, reason: { type: "string" }, fact_ids: factIdList }),
    },
    closest_work_order: { type: "string", enum: workOrderIds },
    set_aside: {
      type: "array",
      items: obj({ work_order: { type: "string", enum: workOrderIds }, reason: { type: "string" } }),
    },
    matches: { type: "array", items: obj({ requirement: { type: "string" }, fact_ids: factIdList }) },
    gaps: {
      type: "array",
      items: obj({
        requirement: { type: "string" },
        plan: { type: "string" },
        open_work_order: { type: "string", enum: openIds },
      }),
    },
    note: { type: "string" },
  });
}
