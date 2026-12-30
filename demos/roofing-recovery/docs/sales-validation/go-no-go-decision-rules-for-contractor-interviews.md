# Go / No-Go Decision Rules for the Contractor Interviews

Use with `contractor-interview-log-and-go-no-go-scorecard.csv`: one row per interview, filled in within an hour of the call. Delete the fictional example row before you start.

> **Note:** these thresholds are a working judgement for a sample of 3–5 conversations. They aren't statistically meaningful and aren't based on external research. Their job is to force a clear decision instead of an "it went well, I think". Change them only *before* you start interviewing, not after you see the results.

## Step 1 — Score each interview (7 signals, 0–2 each, maximum 14)

| Signal | 2 | 1 | 0 | From question |
|---|---|---|---|---|
| **S1 Pilot pile exists** | 25 or more open quotes from the last 2 months, and at least 15 of them $8k+ | 10–24 open quotes | Fewer than 10 | Q5 |
| **S2 Follow-up gap** | No consistent follow-up after the first touch | Some, irregular | A person or software already does it systematically | Q2, Q3 |
| **S3 Text approval works** | Would reply to the approval text, at most with small wording edits | Wants changes to the process (calls, a portal, edits each message) | Would not approve messages this way | Q8, Q12 |
| **S4 Sending channel** | Offers business email or business cell | Maybe, needs to check (partner, IT, CRM) | Neither | Q9 |
| **S5 Warm-lead callback** | Would call back the same or next business day | "When I get a chance" | Wouldn't commit | Q10 |
| **S6 Price accepted** | Picks $300 or $0 + $500 without pushback | Picks one but negotiates | Rejects both | Q15, Q16 |
| **S7 Concrete next step** | Names a specific action and time ("export Friday", "start Monday") | "Send me some info", "call me next month" | None | Q17 |

**Hard stop**, whatever the total: S1 = 0, S3 = 0 or S4 = 0. Without a pile of quotes, approval by text and a way to send, there is no service to sell. Mark `hard_stop_yes_no = yes`.

**Verdict for each interview:**
- **Strong**: total 11 or more **and** S7 = 2 **and** no hard stop
- **Possible**: total 7–10, no hard stop
- **No**: total under 7, or a hard stop

## Step 2 — Decide after 3 to 5 interviews

| Decision | Rule | What to do next |
|---|---|---|
| **GO** | At least **2 Strong** interviews **and** S1 ≥ 1 in at least 60% of interviews | Offer the 14-day pilot to the Strong ones first. Use the minimum steps in the main README before importing any real data. |
| **ITERATE** | Exactly 1 Strong, **or** most are Possible and share the **same** top objection | Change one thing only (price, channel, approval format or pile size), write down what changed, and run 3 more interviews. |
| **NO-GO** | 0 Strong after 5 interviews, **or** S1 = 0 in most interviews, **or** most refuse messages under their name (S3 or S4 = 0) | Stop pitching this offer. Write a short note on what you learned and which assumption failed. |

## Step 3 — Read the pattern, not just the score

After each interview, in the log's `top_objection` and `what_to_change_next` columns, write:
- **The single biggest objection** in their own words.
- **One change** it suggests, if any.

If the same objection comes up in 3 interviews, it's a product problem, not a sales problem. Fix it before you do more interviews.

## Things that do NOT count as a yes

- "That's a great idea" or "I'd definitely use that" without a next step (S7 < 2).
- A yes that depends on something we don't offer (auto-dialing, mass texting, guaranteed jobs).
- Enthusiasm from someone who isn't the owner or the person who decides.

## Privacy reminder

The log holds counts, dollar amounts and the contractor's own words about their business, never homeowner names, phone numbers or addresses. Keep filled-in logs out of the repository if they include anything you wouldn't want public: save them as `real-*.csv`, which `.gitignore` already excludes.
