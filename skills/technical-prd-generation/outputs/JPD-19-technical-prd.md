# Common application recovery patterns

**Status:** Draft - unresolved requirements  
**Type and depth:** Resilience and reliability; standard, because the proposed guidance spans applications, device components and operational monitoring.  
**Owner:** Unassigned; JPD-19 is assigned to Joe O'Reilly.

## Problem and value

JPD-19 reports inconsistent handling of connectivity loss, DNS failure, backend interruption, stale data and process failures. Some applications reportedly remain disconnected until a reboot or manual restart. The initiative proposes reusable recovery standards so teams can specify and verify consistent behaviour, reduce duplicated effort and avoid recovery activity amplifying incidents.

The frequency, affected components and customer impact are not quantified. JPD-17 identifies a reliability baseline as related work, but its availability and applicability are **TBD**. JPD-19 is a 2027 roadmap candidate, not an approved delivery commitment.

## Scope and dependencies

Define and make available agreed recovery guidance for priority applications and device components, including how teams can verify adoption. Catalogue applicable failure scenarios and sequence existing components for later remediation. Priority components, technology stacks, rollout boundaries and approval authority are **TBD**.

Candidate scenarios from JPD-19 include network and DNS loss; API, database and backend interruptions; SignalR and WebSocket failures; authentication failures; stale resources; freezes; and process termination. The scenarios required in the first release are **TBD**.

The ticket identifies the reliability baseline and architecture ownership as dependencies. JPD-14 proposes DDS and DWB self-healing; its relationship to these standards needs confirmation. A Confluence page reports existing recovery work, but its current deployment and applicability to each component have not been independently verified.

Remediating every existing application is not assumed to be part of this initiative. Retry algorithms, shared libraries and reference implementations are engineering choices, not mandated solutions.

## Requirements and verification

The following are proposed **Must** outcomes; unresolved boundaries prevent acceptance.

| ID | Outcome | Verification and pass condition |
|---|---|---|
| FR-001 | Identify priority components and applicable recovery scenarios, including failure, impact and existing behaviour or known gaps. | Review the agreed inventory against supplied incidents and component owners; each in-scope component and scenario has an identified evidence source or explicit unknown. Coverage and approvers: **TBD**. |
| FR-002 | Define observable recovery expectations for each agreed scenario, including recovery windows and behaviour during interruption. | Review and exercise representative scenarios against the guidance; each has a distinguishable pass/fail condition. Time limits, workloads and test environments: **TBD**. |
| FR-003 | Define expected degraded operation, local-data handling and state restoration where applicable. | Exercise an agreed outage and restoration with representative data; verify the specified user-visible behaviour and data integrity against agreed conditions. Data boundaries and outcomes: **TBD**. |
| FR-004 | Define safe limits for recovery activity and conditions for restart or escalation, avoiding restart loops and undue backend load. | Exercise repeated failure and prolonged outage scenarios; compare activity, restart and escalation outcomes with agreed bounds. Thresholds, ownership and observation window: **TBD**. |
| FR-005 | Make approved guidance available to engineering, with a way to verify adoption in new development and sequence priority existing components. | Confirm approval, guidance location, adoption evidence and an agreed component sequence with owners. Approvers, adoption measure and sequencing criteria: **TBD**. |
| FR-006 | Enable recovery trend comparison by device, hospital, customer and release, subject to agreed data access and ownership. | Compare representative recovery records across the agreed dimensions and verify permitted access. Whether this is delivered here or through existing reporting, data coverage and measures: **TBD**. |

**Success measures:** JPD-19 proposes approved standards, reference implementations for priority stacks, adoption in new development and sequencing of existing components. Reference implementations remain a **non-binding proposal** pending engineering's decision. For FR-002 and FR-005, establish a baseline and agree coverage, adoption measure, observation window and measurement owner; all are **TBD**. Do not treat unagreed targets as release gates.

## Risks, rollout and open decisions

| Area | Risk, rollout requirement or open decision | Owner |
|---|---|---|
| Coverage and baseline | Missing evidence or unidentified components can leave recovery gaps. Confirm priority scenarios and applicability of JPD-17 before accepting FR-001. | Unassigned |
| Safe recovery | Aggressive recovery, repeated restarts or unsafe state restoration can amplify disruption or affect data. Agree bounds and verification for FR-002 to FR-004. | Unassigned |
| Trend reporting | Incomplete telemetry or inappropriate access could produce misleading comparisons or expose sensitive information. Confirm reporting ownership, permitted data and coverage for FR-006. | Unassigned |
| Adoption and rollout | Agree approvers, pilot components, release signals, review cadence and rollback or alternative recovery expectations before rollout. | Unassigned |
| D-001: Recovery approach | Engineering to choose appropriate recovery mechanisms and whether reference implementations or shared libraries are needed after scenarios and constraints are agreed. | Engineering |

## Sources

- Jira **JPD-19**, description and comment dated 28 July 2026.
- Jira **JPD-17**, proposed reliability baseline; **JPD-14**, related DDS and DWB self-healing initiative.
- Confluence **Reliability Enhancements and Automated Recovery for Network Outages**, page 7282786316, version 1; reported delivery status requires confirmation.
