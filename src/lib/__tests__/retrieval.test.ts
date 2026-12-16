import { describe, expect, it } from "vitest";
import { buildExtractiveAnswer, retrieveEvidence } from "../retrieval";
import type { AcademicSource } from "../types";

const sources: AcademicSource[] = [
  {
    id: "validation-paper",
    name: "Validation study",
    kind: "paper",
    text: "The model used independent site validation. Entire roadway sections were held out during evaluation to reduce spatial leakage."
  },
  {
    id: "unrelated-paper",
    name: "Binder study",
    kind: "paper",
    text: "Binder viscosity was measured at several temperatures using rotational viscometry."
  }
];

describe("retrieveEvidence", () => {
  it("ranks technically relevant evidence above unrelated text", () => {
    const evidence = retrieveEvidence("Which study used independent site validation?", sources, 3);
    expect(evidence.length).toBeGreaterThan(0);
    expect(evidence[0].sourceId).toBe("validation-paper");
    expect(evidence[0].passage.toLowerCase()).toContain("independent site validation");
  });

  it("returns no evidence for an unrelated concept", () => {
    const evidence = retrieveEvidence("quantum entanglement photon polarization", sources, 3);
    expect(evidence).toHaveLength(0);
  });

  it("refuses to fabricate when evidence is absent", () => {
    const answer = buildExtractiveAnswer("unknown claim", []);
    expect(answer.toLowerCase()).toContain("could not find enough supporting text");
    expect(answer.toLowerCase()).toContain("rather than invent");
  });
});
