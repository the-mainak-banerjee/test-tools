// A made-up Reputation Test result, so reviewers can see the full scorecard without taking the test.
// Nothing here touches the database.
import type { Answers, FriendResponse } from "./db";

export const DEMO_ID = "sample";

export const DEMO_ANSWERS: Answers = {
  s1: "Making B2B onboarding simple",
  s2: "Reliable, gets things done",
  s3: "Maybe",
  s4: "A few, through word of mouth",
  s8: "Once or twice",
  s5: "70",
  s6: "78",
  s7: "That I'm a good executor, but not a strategic thinker",
  name: "Ananya",
};

const R = (r1: string, r2: string, r3: string, r4: string, r5: string, r6 = ""): Answers => ({ r1, r2, r3, r4, r5, ...(r6 ? { r6 } : {}) });

export const DEMO_RESPONSES: FriendResponse[] = [
  R("Onboarding", "First", "Very", "Yes without hesitation", "A specialist", "Product-led onboarding"),
  R("onboarding", "One of a few", "Somewhat", "Yes without hesitation", "A specialist", "Customer education"),
  R("Execution", "One of a few", "Somewhat", "Yes with some", "A doer"),
  R("Onboarding", "Probably not", "Somewhat", "Yes with some", "A doer", "B2B onboarding strategy"),
  R("Customer success", "One of a few", "Very", "Yes without hesitation", "A connector"),
  R("Reliable", "Not sure", "Not really", "Yes with some", "A generalist", "Running a CS team"),
  R("Onboarding emails", "One of a few", "Somewhat", "Yes with some", "A specialist"),
].map((answers, i) => ({ id: `demo${i}`, answers, showName: false, createdAt: 0 }));
