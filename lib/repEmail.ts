// The follow-up email after the test, written from the two answers given in words (Q8 and Q9).
// The POC sends nothing: the draft is saved on the run so the tech team can plug in a sender.
import type { Answers } from "./db";
import { NONE } from "./myYear";
import { Q8_OPTS, firstName, selfParts, selfScore } from "./reputation";

const s = (a: Answers, k: string) => (typeof a[k] === "string" ? (a[k] as string).trim() : "");

export function followUpEmail(a: Answers): { subject: string; body: string } {
  const know = s(a, "q8").replace(/[.!]+$/, "");
  const who = Q8_OPTS.indexOf(s(a, "q8w"));
  const helped = s(a, "q9a"), knows = s(a, "q9b");
  const weakest = [...selfParts(a)].sort((x, y) => x.pts - y.pts)[0];
  const asset = who <= 0
    ? "Then you said nobody outside your company knows it. That is an asset sitting unclaimed."
    : who === 1
      ? "Then you said only your close circle knows it. The people who would pay for it are outside that circle."
      : who === 2
        ? "A few people in your industry already know. A few is a start, not a reputation."
        : "People you have never met already know it. Most people never get there.";
  const help = !helped || helped === NONE
    ? "You couldn't name someone whose career changed because of you. Someone probably exists. Ask one old colleague what they remember you for."
    : !knows || knows === NONE
      ? `You changed ${helped}'s career, and nobody else knows. This week, ask ${helped} if you can tell that story publicly.`
      : `You changed ${helped}'s career, and ${knows} knows it. Ask ${knows} to write two lines about it. That is proof you don't have to write yourself.`;
  return {
    subject: know ? `"${know}": who knows you know this?` : "Your Reputation Test score",
    body: [
      `Hi ${firstName(a)},`,
      know ? `You told us you know something worth paying for: "${know}".` : "",
      know ? asset : "", help,
      weakest ? `You scored ${selfScore(a)} out of 100. The score to fix first is ${weakest.label}, at ${weakest.pts} out of 25. ${weakest.line}` : "",
      "The Second Income Project",
    ].filter(Boolean).join("\n\n"),
  };
}
