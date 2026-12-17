// A made-up Reputation Test result, so reviewers can see the full scorecard without taking the test.
// Nothing here touches the database.
import type { Answers, FriendResponse } from "./db";


export const DEMO_ANSWERS: Answers = {
  q1: "Only my LinkedIn profile",
  q2: "5–20",
  q3: "Somewhere in the last year",
  q4: "1–5",
  q5: "One or two",
  q6: "I make B2B onboarding simple enough that nobody needs a call",
  q7: "Five or more",
  q8: "Getting new B2B customers live in under two weeks",
  q8w: "People I have never met",
  q9a: "Rohan",
  q9b: "Meera",
  name: "Ananya",
};

const R = (f1: string, f2: string, f3: string, f4: string, f5: string, f6 = ""): Answers => ({ f1, f2, f3, f4, f5, ...(f6 ? { f6 } : {}) });

export const DEMO_RESPONSES: FriendResponse[] = [
  R("Onboarding", "Regularly", "Yes, clearly", "Yes, me", "Yes, within a week", "Product-led onboarding"),
  R("onboarding", "A few times", "Roughly", "Yes, someone I know", "Probably", "Customer education"),
  R("Execution", "A few times", "Roughly", "I've heard they help people", "Probably not"),
  R("Onboarding", "Regularly", "Roughly", "Yes, someone I know", "Probably", "B2B onboarding strategy"),
  R("Customer success", "A few times", "Yes, clearly", "Yes, me", "Probably"),
  R("Reliable", "Once or twice", "No", "I've heard they help people", "Probably not", "Running a CS team"),
  R("Onboarding emails", "A few times", "Roughly", "Yes, someone I know", "Probably not"),
].map((answers, i) => ({ id: `demo${i}`, answers, showName: false, createdAt: 0 }));
