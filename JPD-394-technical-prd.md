# Unified production fleet-health visibility

**Status:** Draft - unresolved requirements  
**Type and depth:** Observability and operational improvement; standard, because reporting depends on device telemetry, health definitions and multiple operational data sources.  
**Owner:** Unassigned; JPD-394 is assigned to Joe O'Reilly.

## Problem and value

JPD-394 reports that Product, Engineering and Support lack a single view of application and device health across customers, sites, device types, regions and Datadog organisations. This makes cross-customer prioritisation and assembling incident information harder. A consistent view should help teams identify issues sooner and provide evidence for device and platform investment; the current time and effort baseline is **TBD**.

The initiative is a 2027 roadmap candidate, not an approved delivery commitment. The first release focuses on **US Android set-top box (STB) devices**. Customers, sites and coverage within that fleet remain **TBD**.

## Scope and dependencies

Provide operational and leadership views of the agreed US production fleet, including health, diagnostic context and reporting. Preserve existing monitoring and access controls. EU fleet coverage is outside the first-release scope; any future US/EU aggregation or reporting and its data-sharing boundaries require confirmation. Device remediation and recovery implementation are outside scope.

Candidate dependencies are the common health model in JPD-392, consistent Datadog tagging, available device and application telemetry, deployment/version information and diagnostics. JPD-9 describes related customer reliability dashboard work; whether this initiative extends it is **TBD**. Deployment status and ownership of these dependencies are unconfirmed.

## Requirements and verification

These are proposed **Must** outcomes; unresolved criteria prevent acceptance.

| ID | Outcome | Verification and pass condition |
|---|---|---|
| FR-001 | Represent the agreed priority US Android STB fleet with total counts and healthy, degraded, disconnected, recovering and intervention-required states. | Compare the view with an agreed production inventory and representative state records. Counts and classifications match the agreed definitions; coverage, freshness and reconciliation rules: **TBD**. |
| FR-002 | Allow authorised users to filter by customer, site, region, device type and version. | Apply each filter and representative combinations to known records; displayed results match the selected criteria and permitted scope. Filter values and access rules: **TBD**. |
| FR-003 | Highlight repeated failures and recovery attempts; distinguish stale or missing telemetry from a healthy state. | Exercise known repeated events and stale/missing data; verify each is visible and not represented as healthy solely because data is absent. Thresholds and observation window: **TBD**. |
| FR-004 | Show recent deployments and unexpected versions, and link unhealthy states to relevant diagnostics. | Compare sample deployments and versions with agreed records; follow each relevant unhealthy-state link to the corresponding diagnostic context. Definitions of recent and expected: **TBD**. |
| FR-005 | Provide operational and leadership views, and use the same underlying data for monthly platform-health reports. | Compare an agreed reporting period and scope across both views and a monthly report; matching measures reconcile. Audience content, reporting period and reconciliation rules: **TBD**. |
| FR-006 | Protect customer and operational data and make incomplete or unavailable source data apparent. | Test authorised and unauthorised access and simulate a source outage; access follows agreed policy and the view indicates incomplete or unavailable data rather than presenting it as complete. Policy and outage behaviour: **TBD**. |
| FR-007 | Establish ownership and a review cadence for fleet-health reporting. | Confirm an accountable owner and documented review schedule before release. Owner and cadence: **TBD**. |

**Success measures:** JPD-394 proposes representing priority production devices and identifying affected customers and devices within five minutes. The five-minute measure is an **aspiration**, not a release gate. For FR-001 and FR-002, agree fleet coverage, baseline, start and end of measurement, representative scenarios, observation window and measurement owner before assessing progress. Measurement owner: **Unassigned**.

## Risks, rollout and open decisions

| Area | Risk, rollout requirement or open decision | Owner |
|---|---|---|
| Health accuracy | Missing, stale or inconsistent telemetry can misrepresent fleet health. Agree state definitions, inventory, freshness and verification before accepting FR-001 and FR-003. | Unassigned |
| Access and regions | Cross-customer visibility or US/EU reporting could expose data beyond authorised boundaries. Confirm policy and permitted data before accepting FR-006; no regional restriction is assumed. | Unassigned |
| Existing work | Confirm whether this extends JPD-9 and how JPD-392 and tagging work supply the required data. Confirm whether JPD-393 is a duplicate or separate initiative. | Unassigned |
| Rollout | Agree pilot cohort, monitoring, proceed/stop signals, observation period and rollback or alternative recovery before release. | Unassigned |
| D-001: Data and reporting approach | Engineering to determine how authorised sources and reports provide consistent, traceable results once source availability and regional boundaries are established. | Engineering |

## Sources

- Jira **JPD-394**, description, created 27 November 2026.
- Jira **JPD-392**, proposed common device-health model; **JPD-9**, related customer reliability dashboard; **JPD-393**, substantially similar fleet-health proposal.
- User clarification: first-release scope is US Android STB devices; the five-minute measure is an aspiration.
