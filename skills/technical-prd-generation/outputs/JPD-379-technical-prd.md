# Prevent backend services exhausting database connections

**Status:** Draft - unresolved requirements  
**Type and depth:** Reliability and capacity; standard, because the change concerns shared database capacity and potentially multiple backend services.  
**Owner:** Unassigned.

## Problem and value

JPD-379 identifies a risk that one backend service could consume all available shared database connections, affecting other services. It proposes controlling connection usage, starting with the content tree area, and names Patient, Hospital and TV listings as further candidates. The ticket does not provide an incident, current connection usage, database capacity or affected-customer evidence; these remain **TBD**.

The desired outcome is to preserve capacity for other authorised database consumers when an in-scope service experiences high demand. This can reduce the risk of a shared capacity issue spreading across services. JPD-379 is in the parking lot; delivery timing and approval are not established.

## Scope and dependencies

Engineering will determine the initial service scope and sequencing. Content tree, Patient, Hospital and TV listings are candidates, not a confirmed first-release list. The affected database instances, other consumers, existing connection controls, deployment topology and service owners are **TBD**. Existing functional behaviour, data integrity and authorised access must be preserved.

JPD-379 and related technical story CEP-18298 propose connection pooling and an initial maximum of **50 connections**. The user confirmed that 50 is a starting point, not an agreed acceptance limit. Its scope and safety relative to actual database capacity require engineering assessment. Pooling is a **non-binding implementation proposal**; no technology choice or fixed limit is mandated by this PRD.

## Requirements and verification

The following are proposed **Must** outcomes. Final acceptance depends on the unresolved limits, workloads and environment being agreed.

| ID | Outcome | Verification and pass condition |
|---|---|---|
| FR-001 | Identify the in-scope services, database instances and other consumers, and establish the connection capacity and current usage needed to set safe limits. | Review an inventory and baseline with responsible owners; each in-scope service and database has a documented capacity, relevant usage and measurement source. Coverage, baseline window and owners: **TBD**. |
| FR-002 | Control each in-scope service's database connection usage so it cannot exhaust the shared capacity needed by other authorised consumers. | Under representative peak load and agreed deployment scale, measure actual database connections across all instances of the service and verify usage stays within its agreed aggregate limit. A separate authorised consumer can obtain a connection and complete an agreed operation. Limits, reserved capacity, workload and environment: **TBD**. |
| FR-003 | When an in-scope service reaches its permitted capacity, requests experience agreed bounded waiting or failure without indefinite blocking. | Saturate the agreed limit; measure request outcomes and waiting time, then reduce load and verify service recovers. Acceptable response, time bounds and recovery criteria: **TBD**. |
| FR-004 | Preserve required service behaviour, transaction integrity and access controls during normal operation and capacity pressure. | Run agreed regression, concurrent transaction and authorisation scenarios before, during and after saturation. Results meet the agreed functional and integrity checks; scenarios and pass conditions: **TBD**. |
| FR-005 | Provide operational visibility of connection usage, capacity pressure and failed acquisition so support can identify and respond to exhaustion risk. | Exercise normal load and saturation; verify agreed signals identify the service and database, show usage against its limit and reach the agreed operational owner. Signals, thresholds and owner: **TBD**. |
| FR-006 | Introduce the change with agreed rollout, monitoring and recovery safeguards. | Verify an agreed pilot, proceed/stop signals and rollback or alternative recovery procedure before wider release. Cohort, observation window and decision owner: **TBD**. |

**Success measures:** For FR-002, define the affected databases, aggregate per-service limits, capacity reserved for other consumers, representative workload, baseline, observation window and measurement owner before judging success. For FR-003, agree the acceptable waiting/failure and recovery bounds. Measurement owner: **Unassigned**.

## Risks, rollout and open decisions

| Area | Risk, rollout requirement or open decision | Owner |
|---|---|---|
| Shared capacity | A proposed limit may still exhaust the database when multiple service instances or other consumers are included. Agree aggregate budgets and reserve capacity before accepting FR-002. | Unassigned |
| Service and data impact | Limits that are too restrictive could delay requests or disrupt transactions. Establish representative workloads and integrity checks for FR-003 and FR-004. | Unassigned |
| Operations | Missing or sensitive telemetry can hinder diagnosis or expose data. Agree safe signals, access and alert ownership for FR-005. | Unassigned |
| Rollout | Agree initial services, pilot, stop signals, observation period and rollback or alternative recovery for FR-006. | Unassigned |
| D-001: Connection management | Engineering to select the mechanism and evaluate the proposed 50-connection starting point against measured capacity and deployment scale. | Engineering |

## Sources

- Jira **JPD-379**, description; **CEP-18298**, related technical story and comments, retrieved 10 December 2026.
- User clarification: 50 is a starting point; engineering will decide initial scope; incident and capacity evidence is **TBD**.
