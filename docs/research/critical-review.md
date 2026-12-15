# Critical Review of the Five Specialist Research Reports

- **Review date:** 2026-11-19
- **Role:** Independent critical reviewer (AI research agent). I did not write any of the five reports. My job was to challenge them, not to summarise them.
- **Status:** Research input for the owner. Nothing here is a decision. Where I state a conclusion I label it **[Established finding]**, **[Professional recommendation]** or **[Hypothesis requiring validation]**.

## 1. Method and limits

**What I reviewed.** I read in full:

- `docs/educational-principles.md`
- `CLAUDE.md`
- `docs/research/second-language-acquisition.md` (SLA)
- `docs/research/hebrew-english-transfer.md` (HEB)
- `docs/research/systematic-literacy-and-phonics.md` (LIT)
- `docs/research/vocabulary-listening-and-communication.md` (VOC)
- `docs/research/assessment-and-learning-science.md` (ASM)

**What I checked.**

- Whether each label matches the strength of the evidence actually verified, using each report's own verification column.
- Internal consistency within each report and consistency across the five.
- How far each claim is extrapolated: L1 or immigrant-ELL populations to low-input EFL, adults to children, classrooms to an unsupervised app.
- Practicality for three children on one offline computer.

**Spot-checks.** I ran 13 web searches on 12 decision-relevant citations plus one context fact. The results are in section 8. They have the same weakness as the specialists' checks: I read search listings, abstracts and secondary summaries, not full texts. A "confirmed" result in section 8 means only that the listing agrees with the report.

**Limits of this review.**

- I did not search for missing literature. When I name a research area as missing, I am naming a gap, not reporting findings.
- I mention a few well-known phenomena from my own background knowledge, such as the mutual-exclusivity bias in children's word learning. I did not verify them in this session, and I mark each one as an assumption.

---

## 2. Overall assessment

**Quality.** The five reports are careful and honest about their limits. They are better than most AI-generated literature summaries.

- They separate evidence from recommendation.
- They flag unverified items.
- They warn repeatedly about population mismatch.
- They largely respect the owner's constraints: no microphone, no data-trained scheduler, no age-based tracking.

None of my 12 citation checks found a fabricated source or a direction-of-effect error.

**Reliability.** Reliability is moderate at the level of headline direction and weak at the level of detail. I see three problems.

1. **The label "Established finding" is used too generously.** At least 14 claims carry it even though they rest on one study, on partially verified or unverified sources, on figures quoted from memory, or on a design constraint rather than research. The worst cases are in HEB, where the most decision-relevant Hebrew-specific claims are labelled Established:
   - the CV-body preference (F6);
   - letter-name dominance (F7);
   - vowels being harder (F4).

   These rest on one kindergarten study of 41 children, citing summaries, an unverified paper (Martin 2017) and an Arabic-L1 study. A reader who skims the labels will overrate the Hebrew-specific evidence base. That is the most dangerous mislabelling because it will drive phonics design.

2. **Verification labels depend on the agent, not the source.** The same source gets different verification statuses in different reports:
   - Seymour et al. (2003): "V" in HEB, "Not verified" in LIT.
   - Kahn-Horwitz et al. (2006): "Verified" in SLA and HEB, "citation only" in LIT.

   So the labels record how far each agent got before the search budget ran out. They say nothing about the quality of the source.

3. **Almost all the evidence describes a different learner.** Nearly every finding comes from one of these groups:
   - native English-speaking 4–7-year-olds (phonics);
   - immigrant children immersed in English schooling (L2 literacy);
   - undergraduates (spacing, retrieval, coverage, flashcards);
   - teacher-led classrooms (TBLT, interaction, story reading).

   The actual case combines four features: a low-input EFL setting, Hebrew literacy (possibly at different levels for each child), absolute zero including the alphabet, and unsupervised use of software with no speech. No report found a single study of that combination. The reports admit this, but their recommendations are still written with more confidence than a zero-direct-evidence situation supports.

**Biggest risks.**

1. **Phonics content built on mislabelled Hebrew-transfer claims.** Examples are CV-segmentation remediation and a vowel-first strand. These claims should drive hypotheses and early checks with the learners, not fixed design.
2. **A pool-size problem nobody has quantified.** The early word pool must be, all at once:
   - known orally (principle 2);
   - picturable;
   - frequent or useful;
   - decodable with the first handful of letter–sound correspondences (GPCs);
   - free of hard vowel contrasts.

   That pool may contain only a few dozen words. The reports each add constraints without checking that a usable intersection exists.
3. **Over-reliance on humans in a design meant for independent use.** Speaking, interaction, the output strand, fluency checks, diagnostic placement and correction of sibling dynamics are all pushed to a parent or siblings. The reports never state this as a dependency of the product.
4. **Receptive evidence will overstate learning.** Guessing, elimination, picture give-aways and the replay ambiguity (§3) are only partly handled. Every "independent demonstration" in the MVP will be receptive.
5. **Practical load is underestimated.** Audio volume, Hebrew audio for every instruction, intermittent use that breaks day-based spacing, learner identification on a shared machine, and typing in two scripts are mostly unaddressed.

---

## 3. Cross-report contradictions and tensions

| # | Topic | Report A position | Report B position | Evidence quality | What would resolve it | Provisional view |
|---|---|---|---|---|---|---|
| T1 | **Letter names vs letter sounds** | HEB R2 and O3: teach sounds as the decoding tool and names as a separate labelled item; F7 says Israeli children are name-dominant and give CV syllables as "sounds". | HEB §5.3 itself cites Wasserstein & Lipka: letter *naming* was the strongest predictor of Hebrew PA. HEB F3 says letter *knowledge* predicts EFL spelling but does not say whether that means names or sounds. LIT open question 6 defers the issue. ASM: "letter-name knowledge is not decoding". | F7 rests on citing summaries (PV). No English-letter study with Hebrew children exists. The predictor data are correlational. | The owner can check what each boy already knows: English letter names, sounds or neither. A short within-learner comparison is then possible: teach some letters sound-first and some name-and-sound, and check decoding of CVC words a week later. | Sounds as the decoding tool is defensible **[Professional recommendation]**. Avoiding names entirely is not, because names are culturally present and the 11- and 13-year-olds may already know them. HEB should not present the name-interference risk as established. |
| T2 | **CV-body segmentation vs phoneme-level phonics** | HEB F6 (labelled Established) and R3, P14 "High": make phoneme isolation explicit because Hebrew children favour CV units. | LIT §3.2: extensive oral-only PA is "probably unnecessary" for literate older learners; PA should be taught with letters. LIT §5 suggests onset–rime analytic phonics later. VOC is silent. | Hebrew evidence comes from kindergarteners: 41 children plus one PV 2023 study. Nothing on literate 8–13-year-olds or on transfer to English. My spot-check confirmed syllable-level PA was easier than phoneme-level and final-consonant deletion easier than initial. It did not confirm a "body more accessible than phoneme" claim for older children. | Initial-sound and final-sound identification items run with the three learners, logging CV-type responses as HEB itself suggests. A trial of CV-body blending (*ca*+*t*) against onset–rime blending (*c*+*at*). | Literate 11- and 13-year-olds may show little CV bias **[Hypothesis requiring validation]**. Do not build a remedial PA strand before observing it. LIT's "PA with letters" is the safer default. A body–coda bridge may suit Hebrew readers better than onset–rime word families. Nobody raised this, and it is untested. |
| T3 | **Vowels: priority and order** | HEB R1: build the early phonics strand around vowel spellings and conventions. R4: prioritise vowel minimal pairs receptively. | LIT: no variant of phonics is better established, and the sequence must be justified separately. VOC: choose words by picturability, frequency and utility. ASM: binary discrimination items have a 50% guess rate and need many trials. | HEB's vowel evidence: Martin (NV), Arabic-L1 children (Grades 5 and 8), and Kahn-Horwitz 2020 with ninth graders, where the gains did not carry over to a standardised test (my spot-check confirmed this). No Hebrew-child perception study exists for /ɪ/–/iː/ or /æ/–/e/–/ʌ/. The accent model (HEB OQ5) changes the vowel set. | Decide the accent first. Then run a short receptive minimal-pair check (with enough trials to beat chance) to find which contrasts each child actually confuses. | Short vowels must appear early because CVC words need them. "Building the strand around vowels" and drilling minimal pairs at absolute zero is not supported **[Hypothesis requiring validation]**. Teach a few clearly contrasting short vowels first. Add confusable pairs once the perception check shows they are needed. |
| T4 | **Vocabulary knowledge vs decoding of unknown words and nonwords** | LIT R4: allow pseudowords or unfamiliar words as decoding evidence. Principle 1 also allows "decoding-only practice ... where pedagogically justified". | ASM §3.6 and R7: nonword validity for young EFL learners is unestablished; prefer unseen *real* words known orally; use nonwords sparingly. LIT F10 itself says set-for-variability needs known spoken words, so decoding pays off only against oral vocabulary. Huo & Wang (2017, confirmed) found phonological instruction improves nonword reading but transfers poorly to real reading. | Nonword decoding is standard in L1 assessment. In EFL it is the outcome most easily improved and least connected to real reading. | Record nonword and real-word decoding separately per learner, and see whether nonword success predicts reading of new real words known orally. | Nonwords may be used as a *diagnostic* of GPC application, recorded as decoding-only evidence. They must not count toward reading progress **[Professional recommendation]**. LIT and ASM should agree on one wording. |
| T5 | **Size of the early word pool** | VOC: triangulate YLE/EVP, frequency, picturability, utility and decodability. | LIT: decodable text should use known words. HEB R1: vowel-convention-first. Principle 2: only orally known words in comprehension items. | No report quantified the intersection of these constraints. | A quick count against a draft GPC sequence: how many YLE Pre-A1 picturable words are decodable after 6, 10 and 15 GPCs? | This is a design feasibility risk, not an evidence question **[Professional recommendation]**: count before committing. Oral vocabulary should run ahead of decodability (SLA R1, VOC). Reading-comprehension items will be scarce at first, which is fine. |
| T6 | **Explicit instruction vs meaningful communication** | SLA F5 and R3: explicit beats implicit; give brief explicit explanations of patterns. | VOC F11 and R4: input-based listen-and-do tasks with incidental learning (Shintani). HEB R10 and R11: model grammar in input; no explicit grammar early. | SLA's explicit-instruction meta-analyses are mostly about grammar with adolescents and adults. Shintani 2012 had 15 six-year-olds (my spot-check confirmed this), was teacher-led, and its process analysis credited negotiation of meaning, which an app removes. | Not a real conflict if split by domain: explicit for GPCs and a few chunks, input-based for vocabulary and grammar. Validate by trying both task types and comparing delayed retention per child. | Combine them. Explicit phonics with short Hebrew explanations plus listen-and-do for meaning **[Professional recommendation]**. VOC overstates Shintani as "Established". |
| T7 | **What counts as independent demonstration** | ASM §5 table: "a correct first response with no support used ... recorded with its format" counts. | ASM §3.4 and R4 (same report): "a single correct multiple-choice response should never count ... require success on separate occasions." VOC R6: log replays as support. ASM: "model audio replayed before answering" counts as practice. | Guessing arithmetic is sound. Treating replay as support is a design choice, not evidence. | The owner should decide one rule. Run a few weeks of logs to see how often replay is used and whether replayed-correct items are retained. | Demonstration should require unsupported correct responses on at least two separate occasions, or one recall-format response **[Professional recommendation]**. For *listening* items, one replay should not by itself demote the attempt to practice, because hearing the audio is the stimulus. Count Hebrew glosses, hints and reduced options as support. |
| T8 | **Leitner-style rule vs the owner constraint** | ASM F10 and §5: fixed boxes at 1/3/7/21 days, proposed for approval. | Principle 4 forbids a sophisticated algorithm without approval, and CLAUDE.md allows simple rules to be proposed. SLA R5 and VOC agree that simple rules suffice. | Spacing beats massing and interval shape matters little (Latimier 2021 and Kim & Webb 2022, both confirmed). Leitner itself is "documented only in secondary sources". | Owner approval, then a pilot. The real open issue is intermittent use (§6), not the box values. | Not a contradiction. ASM framed it correctly as a proposal. But the day-based intervals ignore missed days and backlog **[Professional recommendation]**: specify behaviour after gaps before approval. |
| T9 | **Independent use vs human dependency** | Principle 6: design for independent use. | VOC §4.4 and R8: siblings and parent for speaking. LIT R8: parent listening for fluency. SLA R7: family English media. ASM: parent speaking check. VOC §7: "adult guidance needed" for sibling dynamics. | Strong evidence that interaction and output matter (Mackey & Goo; Swain). No evidence on sibling-mediated practice. | An owner decision on whether a parent role is part of the product. | Name it plainly: the MVP cannot cover speaking. Either the owner accepts a light, optional parent role or the app gives up claims about speaking **[Professional recommendation]**. |
| T10 | **Role of age** | SLA F1 and §5: older learners are faster per hour (Established at group level), with hypotheses for the 8-year-old. LIT §7 and VOC §7 give age-specific notes. | HEB §7: frame by Hebrew literacy and performance, not age. Principle 7 says the same. | Group-level age effects come from European school studies of 1–3 hours a week. With n = 3, group means predict little. | Observation. | Age remarks should appear only as reasons to *watch* for something, never as defaults **[Professional recommendation]**. LIT §7 ("Age 8 ... Ages 11 and 13 ...") drifts toward age-based planning. |
| T11 | **Reading-while-listening and synced highlighting** | LIT R8: read-along with reviewed audio as a fluency proxy. | VOC §4.3: RWL only after basic decoding; learners may rely on text over sound. | Adult EFL studies only. | Try it per child after decoding is established. | Agree with VOC on timing **[Hypothesis requiring validation]**. |
| T12 | **Spacing evidence in children** | SLA F6 and ASM F3: spacing and retrieval are Established. | ASM F2 admits mixed child vocabulary evidence. My spot-check confirmed a later Goossens et al. multi-classroom study (2016) found *no* retrieval or long-lag benefit on either test format. | Strong in adults; mixed in children's classroom vocabulary. | Delayed-retention data from the three learners. | Still the best default **[Professional recommendation]**, but present it as "likely helps", not as proven for children. |

---

## 4. Report-by-report challenges

### 4.1 Second-language acquisition (SLA)

- **SLA-1 (mislabel).** F8 is labelled "Established (moderate)" for L1 links helping vocabulary, "especially young learners". The support:
  - Lee & Macaro (2013) is one study. Its children had already had several years of English. My spot-check could not confirm that n = 443 refers to the children.
  - Zhang et al. (2025) is PV from a one-line summary.

  Downgrade to Professional recommendation with limited experimental support.
- **SLA-2 (mislabel).** F9 calls positive game-based vocabulary effects "Established, with study-quality caveats". Both meta-analyses are PV, and their effect sizes and age results are unconfirmed. Downgrade.
- **SLA-3 (extrapolation).** F1 and §5 say the 11- and 13-year-olds "will, on average, progress faster per hour". The supporting studies concern school classes, mostly in European L1s, and measure outcomes years later. Does any of that literature concern zero-alphabet starters who use a non-Latin script? If not, say so in the label.
- **SLA-4 (missing).** Israeli EFL is compulsory from Grade 3 (my spot-check found this in State Comptroller and OECD listings). The report assumes "zero" without discussing why an 11- or 13-year-old Hebrew speaker would have no English. Some school streams teach little or no English, and that would change motivation, attitudes and peer context. The specialist should state that the starting point must be checked, not assumed. HEB §7 does raise this.
- **SLA-5 (missing).** Motivation and persistence in self-directed learning is called "a major unknown", but no literature was searched: self-determination theory, autonomy-supportive design, children's persistence with educational apps. That literature exists and is directly relevant.
- **SLA-6 (unsupported inference).** R4 says immediate choice-based feedback is "the closest app-available analogue to interactional feedback". The interaction meta-analyses credit negotiation and pushed output, and those are absent here. What evidence links feedback on multiple-choice answers to the effects of interactional feedback? If there is none, drop the analogy and cite the testing and feedback literature (ASM) instead.
- **SLA-7 (missing).** Cognates and loanwords. Modern Hebrew uses many English-derived words (for example *computer* and *pizza*; this is my assumption, not verified). That is a ready source of comprehensible early input and a possible pronunciation trap. The report does not mention it.
- **SLA-8 (question).** R7 recommends family English media. Given the privacy and independence principles, is this within the project's remit? It should be framed as advice to the owner, not app behaviour.

### 4.2 Hebrew–English transfer (HEB)

- **HEB-1 (mislabel, high impact).** F6, the CV-body preference, is labelled "Established finding for Hebrew L1". The sources are one 41-child kindergarten study and a 2023 study whose authors were not captured (PV). My spot-check supports the narrower claim: syllable-level tasks are easier than phoneme-level tasks, and final-consonant deletion is easier than initial, tied to body–coda structure. Relabel as "emerging evidence in Hebrew kindergarteners". Explain why this should apply to literate 11- and 13-year-olds, who have years of pointed-Hebrew phonics.
- **HEB-2 (mislabel, high impact).** F7 says Israeli children are name-dominant and give CV syllables as letter sounds. It is labelled Established, but both sources are PV via citing summaries. My spot-check found the same claims only in citing papers. Downgrade. It is also about *Hebrew* letters in pre-readers. What is the basis for predicting interference with *English* letters in literate older children?
- **HEB-3 (mislabel).** F4 says "vowels are the main orthographic stumbling block" and is labelled Established. The Hebrew-specific support is Martin 2017 (NV), plus Arabic-L1 data, plus Kahn-Horwitz 2020. Kahn-Horwitz 2020 taught conventions to ninth graders who had studied English for 3–4 hours a week since Grade 3 (spot-check confirmed). It does not show that vowels are *harder* than consonants. Downgrade to a hypothesis supported by abjad analysis and Arabic-L1 analogy.
- **HEB-4 (mislabel).** F11 (no production assessment) and F3 (a single cohort) carry the Established label. F11 is a design constraint, which the report admits. Use a different label.
- **HEB-5 (overgeneralisation).** R1 says to build the early phonics strand around vowel spellings, but all the evidence comes from learners with years of classroom English. How would a vowel-convention-first sequence interact with the T5 word-pool constraint at absolute zero? Give an example of a first sequence that satisfies both.
- **HEB-6 (missing).** The report does not address the Hebrew keyboard layout or typing English. Israeli keyboards carry both scripts, so children may already know Latin key positions or may not. Switching input languages is a practical barrier for typed-spelling evidence (ASM flags this; HEB does not).
- **HEB-7 (missing).** Cognates and loanwords in Hebrew, their pronunciation adapted to Hebrew phonology, and their likely effect on English vowel perception and on early vocabulary. Not mentioned.
- **HEB-8 (missing).** Reading and learning difficulty. Kahn-Horwitz et al. (2006) appeared in *Annals of Dyslexia* and the Linguistic Coding Differences Hypothesis is cited, but the report never discusses how weak Hebrew decoding or PA might signal a learning difficulty that the app should surface to the owner (without diagnosing).
- **HEB-9 (question).** R12 recommends checking each child's Hebrew reading mode and PA at the start. How can that be done without a microphone, with no assessment instrument approved, and without over-engineering? Is a parent-observation checklist sufficient?
- **HEB-10 (accent).** Open question 5 (General American vs Southern British) is correctly flagged, but it should be a *prerequisite* for P1–P4 and R4, not an open question. The vowel inventory, rhoticity and the "cot/caught" type contrasts all depend on it. Israeli school materials and media exposure may favour one accent. This was not researched.
- **HEB-11 (unverified items still prioritised).** P4 (schwa and weak forms, "High for listening") and R7 rest on "[source not verified]" claims about Hebrew vowel reduction. The priority should wait for verification.

### 4.3 Systematic literacy and phonics (LIT)

- **LIT-1 (mislabel).** Main finding 4 says PA "is more useful when combined with letters", labelled Established. In the sources table, the letters moderator for Ehri et al. (2001, RRQ) and for Bus & van IJzendoorn is marked *memory, unconfirmed*. The recommendation (R2) may still be sound, but the label is not earned in this report.
- **LIT-2 (mislabel).** Main finding 10 (set-for-variability) is labelled Established, but Tunmer & Chapman and Elbro et al. are PV via secondary sources, and the report itself says causality is unresolved. Downgrade.
- **LIT-3 (figure attribution).** d ≈ 0.12 is attributed to Camilli, Wolfe & Smith (2006) via a secondary listing. My spot-check surfaced a d ≈ 0.12 figure attributed to a separate reanalysis by Stuebing and colleagues. Check which reanalysis produced which number before quoting either.
- **LIT-4 (memory figures).** The NRP d ≈ 0.41 is confirmed in my spot-check, but its age and older-reader moderators were not. §6.2's claim that older readers showed smaller phonics effects should be removed or marked as unverified wherever it is used to reason about the 11- and 13-year-olds.
- **LIT-5 (missing, high impact).** The report did not research computer-assisted or app-delivered phonics (§6.5 admits this). This is the delivery mode of the whole project, and a literature on computer-based phonics games for children exists. It was not looked at. This is the most important gap in LIT.
- **LIT-6 (missing).** Handwriting versus typing versus letter tiles for learning letter forms. An app with no handwriting removes a channel that may support letter learning (my assumption: this literature exists, not verified this session). Should the owner consider off-screen letter writing?
- **LIT-7 (overgeneralisation).** "PA instruction ... about 5–18 hours" (memory, unconfirmed) comes from native-speaking pre-readers. It should not be used to plan durations for literate older learners.
- **LIT-8 (question).** Main finding 11 notes that Hebrew-L1 children lagged Circassian-L1 children on English conventions. Does the report have any evidence that Hebrew literacy *speeds* English GPC uptake, as §6.2 and the hypothesis table suggest? Or is the honest position "unknown in either direction"?
- **LIT-9 (internal tension).** R4 permits pseudowords as decoding evidence, while main finding 9 (confirmed via Huo & Wang) shows nonword gains transfer poorly to real reading. State how pseudoword evidence would be used and when it would be ignored. Reconcile with ASM §3.6.
- **LIT-10 (practicality).** R9 says partial-cue-resistant items are essential. Specify how: same-initial-letter distractors, same-length distractors, distractors that differ only in the vowel. Then check the effect on the word pool (T5) and on frustration for weak decoders.

### 4.4 Vocabulary, listening and communication (VOC)

- **VOC-1 (mislabel).** Main finding 5 says formulaic chunks are useful and labels it Established. It rests on one longitudinal study of about 60 learners (Myles et al. 1998) plus a PV review. Downgrade.
- **VOC-2 (mislabel, internally inconsistent).** Main finding 11 is labelled "Established finding, mostly one research programme". A single programme is not "Established" under the report's own definition. My spot-check confirmed that Shintani (2012) had 15 six-year-olds, and that its process findings credit negotiation of meaning, which an app removes.
- **VOC-3 (mislabel).** Main finding 6 (pictures vs L1 translation) is labelled "Established, adult-derived", yet the report calls the evidence "mixed". Carpenter & Olson and Lotto & de Groot are PV. Mixed evidence cannot be an Established finding.
- **VOC-4 (adult extrapolation).** The coverage thresholds (95–98%) come from adults reading or listening to authentic texts. For children with fewer than 200 words, a coverage percentage is not useful guidance. Restate the principle without the adult numbers ("input should be almost entirely known words plus non-verbal support").
- **VOC-5 (licensing and feasibility).** R1 relies on Cambridge YLE and EVP lists. Licensing is flagged but not resolved, and this is a precondition. NGSL is CC BY-SA, which has share-alike implications for the content files. That is an owner decision.
- **VOC-6 (human dependency).** R8 and §7 rely on siblings as interlocutors and note the risk of the older brothers dominating, with "adult guidance needed". The reports should state this as a product dependency (T9), not a footnote.
- **VOC-7 (question).** R6 says to "log replays as support". Does the specialist accept that for listening-comprehension items one replay is part of normal listening, not support? Where is the line? (T7)
- **VOC-8 (missing).** Children's attention and session length, the risk that teenagers find picture-based child content childish (raised only as a hypothesis), and how picture ambiguity affects receptive validity. Abstract words (*is*, *the*, *want*) cannot be pictured, so the "picture, otherwise Hebrew gloss" rule will push early function words onto Hebrew glossing. Is that acceptable?
- **VOC-9 (unnecessary complexity).** The keyword method, metacognitive listening cycles and separately reviewed slowed audio are low-value for the MVP and add audio and design cost. Recommend deferring them.

### 4.5 Assessment and learning science (ASM)

- **ASM-1 (internal contradiction).** The §5 table defines independent demonstration as a single correct, unsupported first response with its format recorded. §3.4 and R4 say a single multiple-choice success never counts and success is needed on a separate occasion. Choose one definition (T7).
- **ASM-2 (mislabel).** Main finding 11 ("without a microphone the app can validly assess ...") is labelled Established. It is a design analysis. "Validly" is also unproven for zero-start EFL children on several formats in the report's own table (maze, latency, nonwords).
- **ASM-3 (child evidence).** Main finding 2 is labelled "Established finding, weaker for this population". My spot-check confirmed the later Goossens et al. multi-classroom study found no benefit of retrieval practice or long-lag repetition on either cued recall or multiple choice. That is a direct null in children's classroom vocabulary learning. Give it more weight than "appeared only in the search summary".
- **ASM-4 (missing: intermittent use).** The 1/3/7/21-day boxes assume regular daily use. Specify what happens after a week offline or unused:
  - the backlog of due items;
  - a review avalanche that demotivates;
  - whether delayed-retention evidence should then be "free".

  This needs a rule before the owner can approve anything.
- **ASM-5 (missing: shared device).** There are no accounts, three learners and one computer. Evidence will be written to the wrong learner if a child forgets to switch profiles or a sibling "helps". This threatens every evidence state, and none of the reports addresses it. Low-tech options: picture-based learner selection at each session start, and an "is this you?" check after idle time.
- **ASM-6 (missing: elimination and mutual exclusivity).** With picture-choice items where some distractors are already known, a child can pick the only unfamiliar picture without knowing the target word. Children's mutual-exclusivity bias in word learning is a well-known phenomenon (reviewer's background knowledge, not verified this session). So "3–4 options" does not fix the guessing problem. Distractors must also be equally known or equally new.
- **ASM-7 (typing confound).** Typing is correctly flagged. But meaning recall in typed Hebrew requires switching keyboard language during an English task. Is that format worth having in the MVP at all, given cost, ambiguity in scoring free Hebrew text and the friction of switching?
- **ASM-8 (question).** §5's unit progression rule ("most items have an independent demonstration") is combined with the stricter demonstration rule from ASM-1. Will that stall the youngest learner? Give a worked example with realistic accuracy rates.
- **ASM-9 (scope).** Are "two delay tiers" and response-latency recording needed in the MVP? See section 7.

---

## 5. Missing research and gaps across all reports

None of the five reports researched the following. Each is decision-relevant.

1. **Motivation and engagement of children in self-directed digital learning.** This covers autonomy, competence feedback, reward design for the 8–13 age range, and dropout. ASM touches gamification using undergraduate data only. For an unsupervised app this is probably the strongest single predictor of whether any learning happens.
2. **Attention and session length by age**, and screen-time guidance for children. No report gives evidence for "keep sessions short".
3. **Computer-assisted phonics and early reading software for children** (LIT-5). This is the closest evidence to the actual product, and it is missing.
4. **Handwriting vs typing vs tiles** for letter learning and spelling, and **typing in two scripts** (keyboard language switching, Latin key positions on Israeli keyboards).
5. **Israeli EFL context.** When English starts (my spot-check: compulsory from Grade 3 in the main streams), school streams where English is taught little or not at all, the Ministry's pre-foundation benchmarks, and what "zero" means for an 11- or 13-year-old. HEB §5.8 and SLA §3.8 cite the curriculum documents only at listing level.
6. **Parental mediation** of children's learning with apps: what light-touch parent roles help, and what parents realistically sustain.
7. **Learning-difficulty signals across L1 and L2.** How persistent difficulty with Hebrew decoding or PA, or unusually slow English GPC learning, should be surfaced to the owner, without the app diagnosing anything.
8. **Accent choice for audio** (HEB-10). This affects vowel inventory, phonics sequence (r-controlled vowels), and alignment with school and media exposure.
9. **Hebrew–English cognates and loanwords** as early comprehensible vocabulary, and their phonological traps.
10. **Hebrew instruction audio.** Principle 6 and every report assume Hebrew audio instructions, yet nobody researched demonstration-based instruction, which allows Hebrew to be faded, or children's ability to follow recorded instructions without an adult.
11. **Evidence on fading L1 support.** All reports note the gap. Nobody looked at the general scaffolding-fading literature (contingent fading), which is not L2-specific but is relevant.
12. **Single-case research methods.** With n = 3, group studies cannot tell the owner whether the app works for a given child. Alternating-treatment and multiple-baseline designs could, and they fit the "observe each learner" recommendations. Nobody proposed them.
13. **Writing and productive written output** beyond spelling single words. The output strand is called "weak" without considering typed sentence building as a microphone-free output channel.

---

## 6. Practicality and offline / computer-first risks

1. **Audio asset volume (high).** Add up the recommendations:
   - Words: several hundred, each needing recorded audio.
   - Sentences and chunks.
   - Stories: VOC R7.
   - Isolated phonemes without added schwa: HEB R2. These are hard to record well and need a phonetically trained speaker.
   - Minimal pairs: HEB R4.
   - Weak-form listening items: HEB R7.
   - A second reviewed voice for transfer checks: ASM R7, Barcroft & Sommers.
   - Optional slowed versions: VOC R6.
   - Hebrew audio for every instruction, explanation and feedback message: principle 6, HEB §7, ASM §7.

   Each item must be recorded *and reviewed* before a lesson is learner-ready (principle 5). That plausibly runs to thousands of reviewed clips. Nobody estimated it. **[Professional recommendation]** Have the owner set a minimal audio budget for the MVP: one English voice, one Hebrew voice, no slowed variants, no second voice until the transfer checks are wanted.
2. **No speaking assessment.** Every report accepts this, which is correct. The risk is that progress displays imply speaking ability. ASM's labelling rule should be binding.
3. **No human interaction.** The output and interaction strands depend on parent or siblings (T9). If the owner does not adopt a parent role, the reports' expected outcomes should be revised down for speaking.
4. **Guessing on receptive items.** Partly addressed. Add the distractor-knownness rule (ASM-6) and partial-cue resistance (LIT-10). Binary sound-discrimination items need many trials per contrast to mean anything.
5. **Keyboard input in two scripts.** Typed English spelling assumes the child can find Latin keys. Typed Hebrew meaning recall needs a language switch. Letter tiles avoid both and should be the default early encoding format **[Professional recommendation]**.
6. **Intermittent use.** Day-based spacing, "delayed" definitions and unit progression all assume regular use. Gaps of days or weeks are likely, and offline-first does not change this. A rule for backlog and catch-up is needed (ASM-4).
7. **Shared computer.** Learner identity errors contaminate evidence (ASM-5). Three learners may also want the device at the same time. This is a scheduling reality that limits total input, and SLA F2 identifies input as the main lever.
8. **Total input is small.** If each child gets 15–30 minutes a day on a shared machine, cumulative English input will be very low. SLA notes this. The reports' recommendations (stories, extensive listening, four strands) assume more time than this budget allows. Prioritisation within a tight budget was not discussed.
9. **Over-testing risk.** Successive relearning, retention sampling, transfer checks, diagnostic placement, minimal-pair diagnostics and reversal logging together could make the app feel like a test. ASM R9 warns about this; the other reports keep adding measurement.

---

## 7. Unnecessary complexity to cut or defer (for the MVP)

**[Professional recommendation]** Defer each of the following until there is a specific need and owner approval:

- **Response-latency recording** (ASM). It is unvalidated, confounded and "descriptive only". Do not collect it.
- **Two delay tiers for retention.** One tier (at least one day later) is enough to start.
- **Second and multiple voices, and slowed audio variants.** Postpone until the base audio exists.
- **Per-letter-pair reversal logs** (HEB R9). Ordinary per-item error records already show this.
- **Keyword mnemonics, metacognitive listening cycles, interleaving schedules, morphology and Structured Word Inquiry, extensive reading, and CEFR or Israeli-level mapping.** Each is plausible later. None is needed for a beginner MVP.
- **Pointed-Hebrew text option.** Hebrew audio already removes the dependency. Add pointing only if a child needs it.
- **Formal diagnostic placement instruments.** A short owner-observed checklist (knows English letter names? sounds? reads Hebrew fluently? types?) plus the first sessions' performance is enough.
- **Hebrew typed meaning-recall items** (ASM-7).
- **Nation four-strands audit "per unit"** as a formal artefact. Use it as a one-page checklist, not a process.
- **A large list of separate phonological "difficulty" items** (HEB P1–P13). Collapse them into a few receptive checks inside ordinary vocabulary and phonics work, as HEB itself mostly suggests.

---

## 8. Citation spot-check results

All checks were made by web search on 2026-11-19, at listing, abstract or secondary-summary level. I read no full texts. Searching was available, and I completed 13 searches.

| # | Citation (report) | Claim checked | Result |
|---|---|---|---|
| 1 | Melby-Lervåg & Lervåg 2014 (SLA, LIT) | 82 studies; reading comprehension d ≈ −0.62; language comprehension d ≈ −1.12; decoding −0.12; PA −0.08; focus on language comprehension | **Confirmed.** Note: published online 2013. One summary reports g = .67 for reading comprehension; the metric difference is unresolved. |
| 2 | Wasserstein & Lipka 2019 (HEB F6) | Hebrew kindergarteners; CV-body vs phoneme units | **Partly confirmed.** 41 children aged 5–6. Syllable-level tasks were easier than phoneme-level; final-consonant deletion was easier than initial (body–coda). Letter naming was the strongest predictor. Supports the narrower claim only. Does not support the "Established" label for older literate children. |
| 3 | Latimier, Peyre & Ramus 2021 (ASM) | Spaced > massed g ≈ 0.74; expanding vs uniform g ≈ 0.03 | **Confirmed.** |
| 4 | Kim & Webb 2022 (SLA, ASM) | Medium-to-large spacing effect; longer spacing better on delayed tests; equal ≈ expanding | **Confirmed.** Study count differs across listings: 48 experiments / 98 effect sizes vs "37 studies". |
| 5 | Lee & Macaro 2013 (SLA F8) | Elementary children n = 443; children benefited more from L1 | **Partly confirmed.** The paper and design (children vs adults, L1 vs English-only) are confirmed. n = 443 is not confirmed as the child sample. The children had already had a few years of English (not zero). |
| 6 | Levin, Shatil-Carmon & Asif-Rave 2006 (HEB F7) | Israeli children know names better than sounds; give CV responses | **Could not be confirmed from the primary source.** The bibliographic record is confirmed. Both claims appear only in citing papers, the same level the specialist reached. Supports downgrading F7. |
| 7 | Huo & Wang 2017 (LIT) | 15 studies; moderate effects on PA and nonwords; small or inconsistent effects on real words and comprehension | **Confirmed.** A citing source adds that only 3 of the 15 studies were judged high quality, which strengthens the "weak base" label. |
| 8 | Ehri, Nunes, Stahl & Willows 2001 (LIT) | d ≈ 0.41 (memory); smaller for older readers (memory) | **d ≈ 0.41 confirmed.** The older-reader moderator was **not confirmed**. A d ≈ 0.12 reanalysis figure appeared attributed to Stuebing and colleagues, not clearly to Camilli et al. 2006 (LIT-3). |
| 9 | Kahn-Horwitz 2020 (HEB F4, R1) | 92 ninth graders; gains on experimental items, not on the standardised test; self-efficacy up | **Confirmed.** Adds that the learners had studied English 3–4 hours a week since Grade 3, so they are not beginners. |
| 10 | Goossens et al. 2014 (ASM) | 9-year-olds; fill-in-the-blank benefit, no multiple-choice difference; later null study | **Confirmed**, including a 2016 multi-classroom study finding no benefits on either format (ASM-3). |
| 11 | Shintani 2012 (VOC F11) | Listen-and-do tasks with young beginners | **Confirmed.** 15 six-year-olds, no prior L2, teacher-led. Process analysis found negotiation of meaning. Supports downgrading the label (VOC-2). |
| 12 | Kahn-Horwitz, Shimron & Sparks 2006 (SLA F10, HEB F2) | L1 PA, word reading and vocabulary distinguish weak and strong EFL readers; SES affects word recognition, not comprehension | **Confirmed** at abstract level. |
| 13 | Israeli EFL start grade (HEB §7 inference; context) | English starts around Grade 3 | **Confirmed** via State Comptroller (2024) and OECD listings: compulsory Grades 3–12 in the main state streams. |

**Failures and contradictions.**

- No source was found to be fabricated.
- None contradicted the direction of the claim it was cited for.
- Three checks undercut the *strength* attached to a claim: #2, #6 and #11.
- One check flagged a possible misattribution of a figure: #8.
- One check found a sample-size claim not confirmed for the stated group: #5.

---

## 9. Conclusions

### Safe to rely on (with the usual population caveats)

- Oral vocabulary and listening comprehension must develop alongside decoding. For L2 learners the larger gap is language comprehension, not decoding (Melby-Lervåg & Lervåg 2014, confirmed; August & Shanahan 2006). **[Established finding]** in immersion populations. The case is plausibly stronger in low-input EFL **[Hypothesis requiring validation]**.
- Explicit, systematic teaching of letter–sound correspondences beats incidental or no phonics for word reading. No variant is proven best, and effects on comprehension are weak and fade. **[Established finding]** (L1 children).
- Spacing beats massing. Interval shape (expanding vs equal) matters little. Retrieval with corrective feedback beats restudy. **[Established finding]** in adults. In children's vocabulary learning the evidence is mixed **[Hypothesis requiring validation]**.
- In-session accuracy overstates learning, and multiple-choice success is weak evidence. **[Established finding]**
- Data-trained schedulers offer nothing at n = 3 offline. A simple, transparent rule is the right class of solution. **[Professional recommendation]**
- Hebrew is an efficient support for meaning, and strict English-only teaching is not evidence-based. **[Professional recommendation]** There is no evidence on how to fade it.
- Speaking and pronunciation cannot be assessed in the MVP. All demonstration is receptive or written. **[Established]** as a design fact, not a research finding.

### Must be treated as hypotheses

- All Hebrew-specific design claims:
  - CV-body segmentation transfer;
  - letter-name interference with English;
  - vowel-first sequencing;
  - which vowel and consonant contrasts each child confuses;
  - guessing habits from reading unpointed Hebrew;
  - a reversal pattern specific to RTL readers.
- Age-based expectations for any individual child.
- That immediate feedback in the app approximates interactional feedback.
- That nonword decoding, read-along, latency or maze tasks validly indicate progress for these learners.
- Whether picture-only or Hebrew-gloss introduction works better, and for which word types.
- Any specific box intervals, unit thresholds or definition of "delayed".
- That listen-and-do tasks keep their benefit without a teacher.

### Must be tested with the three learners (small, owner-run, no data leaves the device)

1. **Starting point.** A short owner-observed check per child: English letter names, English letter sounds, Hebrew reading mode (pointed or unpointed fluency), Latin-keyboard familiarity, and known English words (including loanwords). This tests the assumption of "zero".
2. **CV-body and letter-name transfer.** Initial-sound items, logging CV-type and letter-name responses, plus a small comparison of sound-first and name-and-sound teaching of a few letters.
3. **Vowel perception.** A receptive minimal-pair check after the accent is chosen, with enough trials per contrast to beat chance. It decides which contrasts get practice.
4. **Picture vs Hebrew gloss.** An alternating-treatment comparison within each child, checked by delayed retention after at least a day.
5. **Usage reality.** Actual session length, frequency and gaps per child over two to three weeks before any spacing intervals or unit thresholds are fixed.
6. **Demonstration rule.** Compare single-response and two-occasion definitions against later retention in the logs, then let the owner decide.

### Top five conclusions

1. **The Hebrew-transfer evidence is much weaker than its labels.** F4, F6 and F7 should be hypotheses that drive early checks with the learners, not fixed phonics design.
2. **Check feasibility before writing content.** The overlap of "orally known, picturable, useful and decodable with early GPCs" may be very small. Count it against a draft sequence before committing to the vocabulary or phonics design.
3. **Define independent demonstration before building anything.** ASM contradicts itself. Replay, distractor knownness, mutual exclusivity and learner-identity errors on a shared device all threaten the evidence records that principle 4 depends on.
4. **The product quietly depends on humans.** Speaking, interaction, fluency, placement and sibling dynamics are all pushed to parents or siblings. The owner should decide explicitly whether a light parent role is in scope.
5. **Practical load is underestimated.** Audio volume (including Hebrew instruction audio and pure phoneme recordings), accent choice, intermittent use and two-script typing are bigger risks to the MVP than any unresolved research debate. Set a minimal audio budget and a gap-tolerant review rule first.
