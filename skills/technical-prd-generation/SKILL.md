---
name: technical-prd-generation
description: 'Create proportionate Technical Product Requirements Documents (TPRDs) for backend and platform initiatives: dependency upgrades, resilience, migrations, security, performance and operational improvements. Establish the problem, stakeholder value, scope, affected systems, measurable outcomes, QA acceptance criteria, risks and rollout requirements without writing an engineering design. Use when: defining a technical epic, preparing requirements for backend stories, justifying preventative technical work, or improving an existing technical PRD.'
metadata:
  argument-hint: 'Technical initiative plus optional evidence or existing document (e.g. "RabbitMQ upgrade" or "Database connection resilience")'
  version: "1.0.0"
---

# Technical PRD Generation

Create a Technical Product Requirements Document (TPRD) that explains **why technical work matters, what must be true when it is delivered, and how to verify it**. Engineering owns the solution and technical design.

Write for three audiences:

| Audience | What they must be able to understand |
|----------|--------------------------------------|
| Developers | Problem, scope, required behaviour, affected systems, dependencies and confirmed constraints |
| Testers | Observable outcomes, edge cases, failure and recovery behaviour, acceptance criteria and verification conditions |
| Product and stakeholders | Value, cost of inaction, risk reduction, potential customer impact and what successful delivery achieves |

Use plain language in the opening summary; explain technical terms where needed. Preventing incidents, preserving supportability and reducing operational burden are legitimate outcomes without a new visible feature. Do not invent revenue, incident probabilities or savings to justify them.

## Help

**Input:** An initiative name or problem statement. Optionally an existing PRD, epic, incident report, logs, metrics, vendor lifecycle notice, architecture context or repository.

**Output:** One adaptive TPRD in Markdown, with stable requirement IDs and verification mapped to each meaningful requirement. Drafts visibly retain unresolved questions. If the input contains more than one unrelated initiative, state this, ask the user whether to produce one TPRD per initiative or one combined TPRD, and do not merge unrelated requirement IDs into a single document without confirmation.

**Examples:**

```text
/technical-prd-generation "RabbitMQ upgrade"
/technical-prd-generation "Database connection resilience"
/technical-prd-generation "Review the attached technical epic as a TPRD"
```

No designs, personas, UX flows, external integrations or company-specific workspace folders are prerequisites. If there is a genuine user-visible change, describe its observable impact; do not introduce a UX discovery process by default.

### Boundaries

- Use `prd-generation` for customer-facing product discovery where user journeys and UX are central.
- Use this skill for initiative-level technical requirements, including those that will later become backend epics and stories.
- Use `platform-ticket-generation` for a single evidence-grounded platform ticket rather than an initiative document.
- Engineering design and implementation are not outputs. `software-design` in the architecture plugin is a possible subsequent step if available.
- Do not generate full stories, prescribe task breakdowns, publish documents, create tickets, change infrastructure or implement the initiative unless separately requested.

## Working Rules

### Keep four kinds of statement distinct

| Class | Meaning | Required treatment |
|-------|---------|--------------------|
| Confirmed technical constraint (`C-001`) | A verified or explicitly authorised restriction, such as a support deadline, external contract or approved policy | Record source, authority and implications. A technology preference is not a constraint. |
| Required behaviour or outcome (`FR-001`) | What delivery must achieve, preserve or prevent | Write solution-neutral, observable requirements with priority and verification. Include non-functional outcomes here too. |
| Proposed implementation approach (`P-001`) | An option or suggestion, not an agreed requirement | Label **Non-binding proposal** and keep separate from acceptance criteria. Omit if none were supplied or requested. |
| Engineering decision (`D-001`) | An unresolved solution choice, such as retry strategy or migration mechanism | Record the decision needed, owner or **Unassigned**, evidence needed and when it blocks progress. Engineering owns resolution. |

Use `FR-` IDs for downstream requirements traceability, not because this document is limited to functional behaviour. Do not turn a proposal into a constraint by repeating it in scope, requirements or QA criteria. A specific implementation can be mandatory only with confirmed authority and rationale; otherwise ask or classify it as a proposal.

Keep assumptions and reported-but-unverified claims visibly separate from confirmed facts. A user report is evidence that something was reported, not proof of a root cause. Cite supplied files, tickets, documents or measurements; record source date/version when relevant. Never fabricate citations, current versions, support dates, baselines, owners, agreed thresholds or approvals. Resolve conflicting sources with the user rather than silently choosing one.

### Question proportionately

Read supplied evidence before asking. Ask 3-5 of the highest-value unanswered questions, ordered by how strongly each blocks requirements or acceptance, not a questionnaire for every topic. Ask fewer if fewer remain unanswered. Skip questions already answered by evidence. Do not ask Product to design a technical solution; route solution choices to engineering decisions.

If asked to draft immediately, use available evidence and mark gaps. A missing baseline or target does not justify inventing a number. Mark it **TBD - proposed measurement/owner/decision needed**, and keep the document **Draft - unresolved requirements** where delivery acceptance is not yet testable. Do not claim approval or readiness on the user's behalf.

## Phase 1: Ground the Problem

1. Read the supplied input and relevant accessible context. For existing documents, preserve existing requirement IDs that match the pattern FR-NNN, along with decisions and intentional scope; identify gaps rather than rewriting everything.
2. Read relevant local context or external sources only when available and authorised. Discover actual tools rather than assuming MCP tool names. If access fails or a source is absent, state what could not be verified and ask for an excerpt or proceed with explicit gaps. Do not require a separate workspace or scan unrelated repositories.
3. Establish:
   - What is happening today, or what evidenced future event makes change necessary?
   - Who or what is affected: customers, clinical workflows where relevant, support, operations, developers or dependent services?
   - What happens if the work is deferred? Distinguish observed harm, credible exposure and unknown likelihood.
   - Why now, and what would successful delivery enable or avoid?
4. If the request is just "upgrade technology X", find the reason: support expiry, incompatibility, security exposure, recurring failure or another evidenced need. Do not assume upgrading is itself the business outcome.
5. Summarise the problem, evidence, unknowns and candidate scope before eliciting detailed requirements. Confirm material scope ambiguity with the user.

## Phase 2: Classify and Scale

Select one or more initiative types. Mixed initiatives combine relevant concerns without duplicating sections. These are discovery prompts, **not automatic requirements or implementation prescriptions**.

| Initiative type | Explore when relevant |
|-----------------|-----------------------|
| Dependency, runtime or infrastructure upgrade | Reason and support horizon; current/required supported state; producer/consumer and client compatibility; mixed-version operation; configuration changes; retained data; upgrade and downgrade limitations |
| Resilience and reliability | Failure modes; bounded degradation; recovery expectations; in-flight work; timeouts; duplicate processing and idempotency; ordering/loss guarantees; dependency outage and recovery; resource exhaustion |
| Data, service or platform migration | Contract and data parity; integrity/reconciliation; coexistence; cutover; retained access; reversible versus irreversible changes; decommissioning conditions |
| Security or compliance | Evidenced exposure or policy; affected assets and access boundaries; required control outcome; verification evidence; privacy and audit implications; exceptions and approval authority |
| Performance, capacity or cost | Representative workload and baseline; latency/throughput/capacity or cost per unit; measurement window; regression guardrails; saturation and peak load |
| Maintainability, observability or operational improvement | Specific delivery/support burden; operator needs; diagnosis/detection outcomes; actionable signals; ownership; sensitive telemetry; how reduced burden will be measured |

Choose depth based on blast radius, uncertainty, reversibility, data criticality and operational/customer risk, not the initiative label or number of lines of code:

- **Lightweight:** Localised, understood, low-risk and readily reversible. Usually a short problem/value statement, scope and system list, requirements with verification, and a compact risk/rollout/decision note.
- **Standard:** Three or more system dependencies, a change to a shared interface, or any change that alters production runtime behaviour for a service with more than one consumer. Add an explicit dependency view, failure/recovery cases, acceptance coverage, rollout safeguards and open decisions.
- **High-risk:** Broad fleet impact, critical workflows, sensitive data, irreversible migration or substantial uncertainty. Expand compatibility, integrity, security, staged delivery, recovery/forward-fix, monitoring and release gates as relevant.

Explain the chosen depth briefly. Expand only where risk or ambiguity warrants it. A small security change may still be high-risk.

## Phase 3: Elicit Requirements and Delivery Boundaries

### Scope and system boundaries

State what changes and what explicitly stays unchanged. Include non-goals to prevent incidental refactoring or feature work from entering scope. Distinguish current observed behaviour from intended behaviour.

Identify affected services, data stores, brokers, producers/consumers, external integrations, shared infrastructure and operational tooling as relevant. For each material dependency capture:

| System or dependency | Relationship / contract | Required change or preserved behaviour | Owner / coordination | Evidence or unknown |
|----------------------|-------------------------|----------------------------------------|----------------------|---------------------|

A lightweight document may use a sentence or compact list instead. Do not invent service names, architecture, topology or ownership. Existing architecture informs boundaries; the TPRD does not specify a new architecture.

### Outcomes and acceptance

Give each meaningful requirement one stable `FR-` ID. Use **Must**, **Should** or **Could** to distinguish delivery gates from desirable outcomes. Keep IDs stable on revision; do not reuse retired IDs.

| ID | Priority | Required behaviour / outcome | Rationale / source | Verification and pass condition |
|----|----------|------------------------------|--------------------|--------------------------------|

Acceptance must test the requirement, not merely confirm a deployment completed. A requirement is incomplete if QA cannot distinguish pass from fail.

For quantitative outcomes specify metric, baseline (or baseline collection action), target, workload/environment, observation window and evidence source. For qualitative outcomes define an observable invariant or result. Not every requirement needs a numeric target. Do not claim "no impact", "zero data loss", "backwards compatible", "secure", "fast" or "resilient" without defining boundaries and how that claim will be verified.

Connect stakeholder success measures to `FR-` IDs, with a measurement owner or **Unassigned**. Release acceptance and post-rollout success may use different windows; distinguish them.

### QA verification coverage

Map verification to every requirement ID, inline for small initiatives or in a separate acceptance table when needed:

| Requirement IDs | Scenario and preconditions | Expected observable result / pass condition | Verification method and evidence | Environment / dependencies |
|-----------------|----------------------------|--------------------------------------------|----------------------------------|----------------------------|

Use Given/When/Then when it improves clarity; do not force it for every measurement. Cover normal behaviour, boundaries, relevant failures and recovery, and preserved behaviour/regression paths. Examine applicable risks such as:

- Dependency unavailable, slow, intermittently failing, then restored.
- In-flight requests/messages, duplicates, ordering, partial completion and data integrity.
- Supported client/version combinations, mixed deployment states and external contracts.
- Load/resource pressure and recovery without manual intervention, where required.
- Access control, sensitive data and telemetry exposure.
- Upgrade/cutover, rollback or forward recovery, and observability of failed rollout.

Do not demand every scenario for every initiative. Explain significant exclusions or unavailable test environments, and record residual risk and the acceptance decision needed. Define test conditions and expected evidence, not detailed test scripts, production fault injection instructions or code.

### Risks, rollout and customer impact

Always consider compatibility, resilience, security/privacy, operability and potential customer impact. Summarise low-risk/not-applicable areas with reasons rather than creating empty sections.

For each material risk identify the failure/impact, affected scope, evidence or uncertainty, required mitigation outcome, verification and accountable owner or **Unassigned**. Do not invent probability or severity scores.

Present risks, rollout and open decisions in a combined Markdown table with columns **Area**, **Risk, rollout requirement or open decision**, and **Owner**. Use **Unassigned** for unknown owners, and keep unresolved details visible as **TBD**.

Establish proportionate delivery requirements:

- Service continuity, acceptable disruption, affected customers/sites and any communication or maintenance-window needs. If no visible behaviour changes are intended, state what must be preserved and any transient disruption exposure.
- Prerequisites and cross-team coordination; proposed sequencing stays advisory unless it is a confirmed dependency.
- Whether staged exposure is needed, the signals and observation window for proceeding or stopping, and who makes that decision.
- Recovery expectations and rollback feasibility. For irreversible changes record a required forward-recovery/restore outcome and the engineering decision needed; never assume rollback is safe.
- Operational readiness: evidence needed from monitoring/alerts, support ownership and runbook updates where relevant.

Keep deployment commands, configuration recipes, exact retry algorithms, class/file changes, schema designs, detailed topology and implementation subtasks out of the requirements document. Capture unresolved choices as `D-` entries instead.

## Phase 4: Compose the Adaptive TPRD

Compose **one document per agreed TPRD**, not a rigid numbered template. Merge related sections for lightweight work and add named type-specific sections only where useful. Do not emit empty headings, irrelevant personas/UX sections or a fixed 14-section structure.

Target 500-900 words for each final TPRD, including tables. Use concise wording and avoid repetition; do not pad a shorter document. Do not omit requirements, verification or material risks to meet the target. If they cannot fit, exceed the target and flag this in the handoff.

Every document must communicate these essentials, whether through prose or tables:

- **Identity and status:** Initiative, selected type(s), depth with rationale, document status and known owner(s).
- **Problem, value and success:** Evidence, why now/cost of inaction, stakeholder benefit and measurable success.
- **Scope and affected systems:** In/out of scope, preserved behaviour and material dependencies.
- **Constraints and requirements:** Distinct confirmed constraints and traceable outcomes with acceptance/QA coverage.
- **Risk and delivery:** Relevant risks, operational/customer impact, rollout and recovery expectations.
- **Unknowns and decisions:** Assumptions, unresolved questions with owner/blocking point, separate non-binding proposals if any, and source references.

For standard/high-risk documents, separate tables can make constraints, dependencies, QA coverage and release gates easier to review. Include proposed approaches only when they help explain supplied context or the user requests options. Do not generate a solution catalogue unprompted.

### Output location and handoff

Use a user-specified output path first. Otherwise, if the current workspace contains `skills/technical-prd-generation/SKILL.md`, propose its `outputs/` folder; in other workspaces, propose the workspace root. Use `<JIRA-key>-technical-prd.md` when a Jira ticket is supplied (for example, `JPD-14-technical-prd.md`), or `technical-prd.md` otherwise. Confirm before writing and create the output folder if needed. If a candidate file already exists, read it and confirm whether to revise it or choose a new path; never silently overwrite another initiative.

This skill is standalone: do not initialise or mutate `.copilot-project.json`, project metadata or a shared team folder. A supplied existing project may use its established `inputs/prd.md` location only with user confirmation and without discarding existing requirements.

State that `story-generation` expects an established project folder **and architecture outputs**, not just a TPRD. Stable `FR-` IDs support traceability but do not by themselves establish pipeline compatibility. Do not claim the pipeline has been bootstrapped or auto-run downstream skills.

## Phase 5: Review and Finalise

Self-review the draft before handing it back:

1. **Problem first:** Is the need and value understandable to a stakeholder without assuming newer technology is inherently better?
2. **Design boundary:** Are algorithms, architecture choices and unapproved proposals kept out of mandatory scope and acceptance criteria?
3. **Grounding:** Are constraints sourced, facts separated from reports/assumptions, and missing evidence explicit?
4. **Coverage:** Can a developer see scope, unchanged contracts and dependencies? Are relevant compatibility, failure/recovery, security and customer impacts addressed?
5. **Testability:** Does every meaningful requirement have an ID, priority, observable pass condition and verification method? Are targets and measurement conditions agreed or visibly unresolved?
6. **Delivery safety:** Are stop/proceed signals, ownership, disruption and recovery requirements proportionate and explicit?
7. **Proportionality:** Is the document within the 500-900 word target, or is an exception necessary to preserve requirements, verification or material risks? Can irrelevant content be removed or merged without losing a requirement or hiding a material risk?

Correct issues supported by existing evidence. Ask for unresolved material decisions or retain them visibly as blockers; do not resolve engineering choices yourself to make the document look complete. Record **Draft - unresolved requirements** if unknowns prevent measurable acceptance or safe rollout. Otherwise label **Ready for review**, never implicitly approved.

Save to the agreed location if file writing is available; otherwise return Markdown and explicitly say it was not saved. Report the output location/status and only the material questions that remain. Do not imply external publication.

### Calibration examples

These are authoring examples, **not facts or default thresholds**:

| Input | Good requirements focus | Avoid |
|-------|-------------------------|-------|
| "Upgrade RabbitMQ" | Establish support/security/compatibility reason; identify broker clients and retained messages; define supported combinations, required delivery guarantees and upgrade/recovery acceptance | Inventing source/target versions, asserting lossless downgrade, or prescribing a cluster topology |
| "Add database connection resilience" | Establish failure evidence; define observable behaviour during outage and restoration, bounded request failure/recovery, transaction integrity and operational signals | Mandating a retry library, retry count, circuit-breaker pattern or pool size without authority |
| "Small reversible library update" | Compact problem/value, affected consumers, compatibility acceptance and short rollout/risk note | Producing a long migration document or demanding UX artefacts |
| "Irreversible data migration" | Explicit integrity/reconciliation, coexistence/cutover boundaries, customer exposure, forward recovery and release gates; unresolved choices go to engineering | Promising rollback or supplying a schema/cutover algorithm as the requirements |

For example, replace "Use five retries with exponential backoff" with "During the agreed transient-outage scenario, requests meet the agreed failure bound; after connectivity returns, service recovers within the agreed recovery window without operator action, with transaction integrity preserved." The failure bound, recovery window, workload and integrity checks still need evidence or agreement before this can be accepted. Record retry strategy as an engineering decision, not an implied mandate.
