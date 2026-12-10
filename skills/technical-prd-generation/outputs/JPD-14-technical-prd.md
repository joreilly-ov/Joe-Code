# DDS and DWB self-healing

**Status:** Draft - unresolved requirements  
**Type and depth:** Resilience and reliability; standard, because recovery crosses device connectivity, backend services and operational monitoring.  
**Owner:** Unassigned; JPD-14 is assigned to Joe O'Reilly.

## Problem and value

JPD-14 reports that DDS and DWB failures can leave devices silent, disconnected or stuck connecting until a reboot, resume event or manual intervention. Its goal is automatic recovery from common transient failures, reducing prolonged disconnections and manual restarts and limiting disruption from brief infrastructure interruptions. The frequency and customer impact of these failures have not been quantified.

The immediate priority is **state resynchronisation after reconnection**. The wider ticket identifies connection and process failures for investigation; the exact failure scenarios included in the first release remain to be agreed. The ticket is a 2027 roadmap candidate, not an approved delivery commitment.

## Scope and dependencies

Cover DDS and DWB recovery sufficiently to restore correct state after a connection returns, record recovery outcomes and surface unsuccessful recovery to support. Preserve existing intended device behaviour and access controls. Product scope, affected customer workflows and the authoritative state to restore require confirmation. Unrelated feature development and prescribing a recovery implementation are out of scope.

Dependencies include DDS and DWB components, connectivity and backend services, plus recovery instrumentation and operational monitoring. JPD-14 lists common recovery patterns and recovery instrumentation as dependencies. A Confluence monitoring page describes DeviceHub monitoring for DDS and DWB as under development or refinement; deployment and validation status are unconfirmed.

## Requirements and verification

All requirements below are proposed **Must** outcomes; their precise acceptance boundaries require agreement.

| ID | Outcome | Verification and pass condition |
|---|---|---|
| FR-001 | After an in-scope transient interruption and reconnection, the affected device automatically restores the agreed current state without a manual reboot or restart. | In a representative environment, interrupt and restore connectivity; compare device state with the agreed authoritative state. Pass when required state matches without manual intervention. Failure scenarios, state fields and time limit: **TBD**. |
| FR-002 | Recovery remains bounded and does not create unsafe restart loops or excessive backend load. | Exercise repeated interruptions and an extended outage; observe restart activity and backend load against agreed limits. Limits and observation window: **TBD**. |
| FR-003 | Recovery attempts and outcomes are visible to support, product and engineering, with comparison by site, firmware, hardware generation, floor/tower, Android/ROM version and vendor where available and authorised. | Inspect recovery records and compare representative issues across each agreed dimension. Required fields, access and data availability: **TBD**. |
| FR-004 | Failed automatic recovery produces an actionable escalation after the agreed recovery boundary. | Force recovery to fail; verify an alert identifies the affected device or scope, failure and next action, and reaches the agreed owner. Boundary, recipient and alert timing: **TBD**. |
| FR-005 | A controlled customer/device pilot demonstrates recovery and permits a safe stop or recovery if issues occur. | Review pilot evidence against agreed acceptance and stop criteria; exercise or otherwise verify the agreed recovery procedure. Cohort, owner and criteria: **TBD**. |

**Success measures:** JPD-14 proposes at least 90% automatic recovery for targeted transient failures within five minutes and a material reduction in manual interventions. These are **aspirational end goals**, not agreed release gates. Define the baseline, qualifying failures, denominator, timing start/end, environment, observation window and measurement owner before judging progress against FR-001. Define the baseline and reduction measure for manual interventions separately. Measurement owner: **Unassigned**.

## Risks, rollout and open decisions

| Area | Risk, rollout requirement or open decision | Owner |
|---|---|---|
| State resynchronisation | Incorrect or stale state could affect device users. Agree authoritative state and a representative verification environment before accepting FR-001. | Unassigned |
| Recovery activity | Repeated recovery could burden services or cause restart loops. Agree limits and monitoring for FR-002. | Unassigned |
| Telemetry | Sensitive information may be exposed. Define permitted fields and access before accepting FR-003. | Unassigned |
| Pilot and rollout | Pilot scope, customer communication, observation window, proceed/stop signals and rollback or forward-recovery feasibility are **TBD** before rollout. | Unassigned |
| D-001: Recovery mechanisms | Select safe recovery and resynchronisation mechanisms after failure scenarios, state boundaries and operational limits are agreed. Watchdog, retry and connection-state approaches in JPD-14 are non-binding proposals. | Engineering |

## Sources

- Jira **JPD-14**, description and comment dated 28 July 2026; the comment requests comparison across device and site dimensions.
- Confluence **Datadog || Monitoring & Observability**, page 7259815942, version 2, last reviewed 11 November 2026.
