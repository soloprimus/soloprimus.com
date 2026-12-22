---
title: Everyone Wants a Custom AI Chip. Does the Math Actually Work?
summary: Building custom AI silicon looks like an easy way to avoid Nvidia's 70% gross margins. Once software, migration rates, and rapid model turnover are counted, Broadcom collects first while the hyperscalers play three very different games.
topic: ai
date: 2026-12-22
---

Google, Amazon, Meta, Microsoft, OpenAI, and Anthropic are all building—or planning to build—custom AI chips.

At first glance, the arithmetic looks obvious. Nvidia earns roughly 70% gross margins on its GPUs. If a tech giant has the engineers and the cash, designing silicon in-house seems like a straightforward way to keep that margin for itself.

Open the full ledger, and the picture flips. ==For most companies, custom AI chips rarely pay back on pure cost savings—and once hidden expenses are counted, they can easily cost more than buying Nvidia off the shelf.== The first party reliably collecting large, certain profits from the custom-silicon wave is Broadcom, the design and networking partner helping big tech build these chips. In its fourth fiscal quarter of 2026, Broadcom's AI semiconductor revenue reached $22.3 billion—up 245% year over year—with next-quarter guidance climbing to $26 billion.

Not a single hyperscaler has disclosed a standalone return on investment for its custom AI chips. Broadcom, meanwhile, has already banked the upside. How does the math actually work?

## The Economic Hurdle: How Much Scale Does a Custom Chip Require?

The most visible bill in chipmaking is getting the silicon designed and taped out at TSMC. A 2023 Semiconductor Industry Association (SIA) report noted that designing a leading-edge 3-nanometer chip can exceed $1 billion, while earlier IBS estimates placed 5-nanometer design around $416 million and 3-nanometer around $590 million.

That covers only the die. Two recurring expenses sit right behind it: software and systems.

A fresh chip arriving from the fab does nothing when you plug it in. You need hundreds—often over a thousand—engineers writing and maintaining compilers, drivers, core libraries, framework integrations, profilers, and debugging tools. Amazon maintains an entire software suite called Neuron just to keep its Trainium chips usable, and every time model architectures shift, the software team has to re-optimize. Add high-bandwidth memory, server boards, cooling, networking fabrics, and cluster operations, and the fixed bill compounds fast.

The semiconductor newsletter *Silicon Atlas* laid out a useful benchmark calculation (an illustrative industry model, not a company filing).

Suppose a company spends $600 million in fixed upfront investment across silicon, software, and systems, and the finished chip delivers a genuine 20% all-in cost advantage over Nvidia GPUs after operations and depreciation.

To break even in two years, the chip must save $300 million per year. At a 20% savings rate, the company needs at least **$1.5 billion per year** in baseline compute spend—and it must migrate **100%** of that workload onto the custom chip just to reach break-even.

In practice, 100% migration almost never happens. If software friction or production risk limits migration to half the workload, the required baseline doubles to **$3 billion per year**. If only a quarter migrates—or if AI workloads pivot fast enough that the chip has only a one-year useful window—the break-even threshold jumps to **$6 billion per year**.

| Fixed Upfront Cost (Illustrative) | Net All-in Savings | Share of Workload Migrated | Target Payback | Required Annual Baseline Compute |
| :---: | :---: | :---: | :---: | :---: |
| $600M | 20% | 100% | 2 years | $1.5B / year |
| $600M | 20% | 50% | 2 years | $3.0B / year |
| $600M | 20% | 25% | 2 years | $6.0B / year |
| $600M | 20% | 50% | 1 year | $6.0B / year |

It resembles an airline debating whether to build its own jets instead of leasing from Boeing. Even if a homegrown plane burns 20% less fuel per flight, thin routes, low load factors, or a shift in aircraft demand a year later will let R&D and maintenance swallow every dollar saved on fuel.

Silicon does not generate profit on its own. Payback requires a large, stable internal workload that can actually move onto the chip. Worse still, AI architectures rotate almost yearly—shifting from pure pre-training scale to long-context reasoning and reinforcement learning. A custom chip takes roughly two years from blueprint to rack-scale deployment, leaving ample time for Nvidia's next general-purpose generation to close the gap before the old chip pays off.

## Where the "30% Cheaper TPU" Debate Breaks Down

If the hurdle is this steep, why do headlines routinely claim Google's TPUs are 30% to 40% cheaper than Nvidia?

The most cited figures come from SemiAnalysis, which modeled that even after Google's rental margin, seventh-generation TPU hourly total cost of ownership could run up to 30% below Nvidia's GB200 and up to 41% below GB300—estimating that Anthropic's rental of 600,000 TPUs on Google Cloud came in near $1.60 per chip-hour.

Those numbers traveled widely, yet two caveats sit right underneath them.

First, **comparing cost per hour ignores how much useful work gets done in that hour**. If a 30%-cheaper chip runs a given model noticeably slower, or forces engineers to spend two months adapting new features, the cost per unit of quality-matched output can flip completely. SemiAnalysis founder Dylan Patel later clarified in December 2025 that the hourly cost comparison did not incorporate performance.

Google is also a major investor in Anthropic, making an estimated $1.60 rate a poor proxy for open-market pricing. Around the same period, Google Cloud's published one-year list price for the prior-generation Trillium TPU stood at $1.89 per hour. Google Cloud itself still buys Nvidia GPUs at scale because most external enterprise customers remain standardized on Nvidia's software stack.

Second, **skipping Nvidia's 70% gross margin does not mean keeping all 70%**.

In an April 2026 interview, Jensen Huang was asked directly why hyperscalers wouldn't just build chips that are merely "good enough" to capture Nvidia's margin. His reply was blunt: even with custom silicon, buyers still pay design and manufacturing partners such as Broadcom—whose custom-silicon margins sit near 65% compared with Nvidia's roughly 70%. The margin shift is far narrower than headline comparisons imply.

Huang is obviously an interested party, yet Broadcom's financials confirm half his point. Broadcom's AI semiconductor revenue jumped from $10.8 billion in Q2 FY2026 to $22.3 billion in Q4 FY2026. Hyperscalers absorb the R&D, software porting, and obsolescence risk, while Broadcom locks in margin before any customer proves payback.

Huang also challenged TPU and Amazon's Trainium to compete publicly on open inference benchmarks such as InferenceMAX and MLPerf—while candidly acknowledging an early strategic miss: Nvidia was not yet big enough years ago to write a $5 billion to $10 billion check into Anthropic the way Google and Amazon did to anchor cloud compute demand.

That does not make Nvidia invulnerable. For a decade, general-purpose GPUs beat custom chips on two pillars: programmability as algorithms change (Huang himself noted that process shrinks yield roughly 25% a year, whereas 10x–50x leaps come from co-designing software and algorithms) and the depth of the CUDA ecosystem.

In October 2026, however, Microsoft Azure hardware VP Saurabh Dighe pointed to a new variable while discussing Microsoft's upcoming Maia 300 inference chip (targeted for multi-gigawatt deployment starting in 2027): Microsoft has begun using **AI agents to automatically write and optimize low-level kernel code**, reducing reliance on massive human compiler teams.

For now, that remains an executive interview claim without independent third-party benchmarks against CUDA. If AI-generated kernel optimization genuinely works at scale in 2027, the slowest and most expensive wall protecting Nvidia's margin—the software moat—will begin to thin.

![Risk and margin distribution across custom AI silicon: hyperscalers bear fixed R&D, software porting, migration, and obsolescence risk while Broadcom locks in design/shipping margins and Nvidia defends general-purpose software economics.](/assets/images/essays/custom-ai-chips-ledger/fig01-profit-risk-flow-en.png)

## Why Five Giants Keep Building Anyway

Judged strictly by a two-year cost-savings payback test, most custom silicon projects struggle. Yet Google, Amazon, Meta, OpenAI, and Anthropic keep doubling down. Place their 2026 disclosures side by side, and they are playing three distinct strategic games.

| Company | Publicly Disclosed 2026 Progress | The Real Ledger They Are Running | What Public Data Still Has Not Proven |
| :--- | :--- | :--- | :--- |
| **Google** | Q2 confirmed direct sales of TPU rack systems into external customer data centers (revenue mostly recognized in 2027) | Massive internal search/model volume plus external cloud and hardware sales to amortize R&D twice | No standalone TPU margin disclosed; the famous 2017 TPU paper benchmarked aging GPUs |
| **Amazon** | Chip business passed $25B annualized run-rate; >2.1M AI chips deployed over 12 months (over half Trainium) | Cloud scale bundling multiple in-house chips into multi-year enterprise compute commitments | The $25B figure includes Graviton CPUs and Nitro networking chips—not standalone Trainium revenue or profit |
| **Meta** | April deal with Broadcom for four MTIA generations over two years, >1 GW initial commitment | Huge, stable ad-recommendation workloads plus explicit "supply-chain leverage" in GPU negotiations | No disclosed R&D spend or verified savings; ad lifts cannot be cleanly isolated to silicon |
| **OpenAI** | 10 GW planning pact with Broadcom and June engineering samples, plus multi-GW Amazon Trainium deals | Renting ready compute to stay in the race now while buying supply autonomy three years out | Sample production performance remains undisclosed; far from proving payback |
| **Anthropic** | 10-year >$100B AWS commitment + ~3.5 GW Google TPU starting 2027, while hiring its own silicon team | Using hyperscaler capacity to scale today while building internal design control to avoid lock-in | Still assembling a team; no mass-produced in-house chip yet |

Google and Amazon are playing **external amortization at cloud scale**. Both already carry enormous internal demand, and both now monetize silicon externally—Google by selling full TPU systems into customer data centers, Amazon by folding in-house silicon into a $25B+ annualized chip segment (keeping the accounting boundary clear: that figure bundles Graviton server CPUs and Nitro networking silicon alongside Trainium). Among the five, only these two have visibly cleared the pure scale bar.

Meta is playing **stable ad workloads plus bargaining power**. Feed recommendation is massive and structurally stable—ideal for specialized silicon. Just as importantly, Meta executives stated plainly on their Q2 2026 earnings call that custom silicon buys strategic flexibility and supply-chain leverage. Holding a working internal alternative changes the tone of negotiations when buying hundreds of thousands of GPUs. Even if a custom chip merely breaks even on its own ledger, shaving a few points off Nvidia procurement across the rest of the fleet makes the investment pay.

OpenAI and Anthropic are playing **buy capacity today, secure optionality tomorrow**. Anthropic committed over $100 billion over ten years to AWS and ~3.5 gigawatts of Google TPUs while publicly recruiting chip designers; OpenAI pairs multi-gigawatt Trainium contracts with a 10-gigawatt Broadcom roadmap. There is no contradiction here. Falling six months behind in frontier models is existential, so you rent whatever compute works today; once inference traffic stabilizes two or three years out, no lab wants its survival permanently tied to a single vendor's allocation sheet.

## Two Yardsticks for the Next Custom-Chip Keynote

The next time a tech giant unveils a custom AI chip, ignore the peak-TOPS slides and track two numbers instead.

First, will they submit the chip to open third-party benchmarks such as InferenceMAX and publish the actual cost per unit of quality-matched output under real latency limits? Announcements that showcase peak theoretical speed while avoiding real output-per-dollar tests are mostly theater.

Second, what percentage of the company's core revenue-generating workload actually migrated onto the chip, and how many months did the move take? Announcing tape-outs, holding up engineering samples, and signing multi-gigawatt memoranda of understanding is easy. Fixed R&D only starts coming back once core production traffic runs reliably on the new silicon.

As of late 2026, no major tech company has published a full standalone P&L for its custom AI chips; every estimate above rests on earnings disclosures, executive interviews, and industry models. That economic hurdle is not permanent either. If automated kernel optimization via AI agents genuinely matures in 2027—compressing software bring-up from years to months—the break-even bar will fall, and far more companies will be able to make custom silicon pencil out.
