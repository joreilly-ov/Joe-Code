# Technical PRD Generation

Create outcome-driven Technical Product Requirements Documents (TPRDs) for backend and platform initiatives without turning requirements into an engineering design.

## Usage

```text
/technical-prd-generation "RabbitMQ upgrade"
/technical-prd-generation "Database connection resilience"
/technical-prd-generation "Review the attached technical epic as a TPRD"
```

Supply a problem statement or initiative name. Existing PRDs, epics, incident reports, metrics, vendor notices and repository context are optional inputs. UX designs and external tools are not prerequisites.

## Approach

The skill grounds the problem and stakeholder value, identifies the initiative type and risk, elicits requirements, composes a proportionate document, then reviews it for gaps.

It adapts to upgrades, resilience, migrations, security, performance and operational improvements. Small reversible changes get compact requirements; broad or irreversible changes receive deeper compatibility, data integrity, rollout and recovery coverage.

Four classes remain distinct:

- **Confirmed constraints:** Sourced restrictions, not technology preferences.
- **Required outcomes:** Stable `FR-` IDs, priorities and observable verification.
- **Proposed approaches:** Explicitly non-binding and separate from acceptance criteria.
- **Engineering decisions:** Open solution choices owned by engineering.

The result serves developers defining scope, QA verifying normal/failure/recovery behaviour, and stakeholders assessing value and risk reduction. Missing evidence and unagreed targets remain visible; the skill does not invent metrics or claim approval.

## Output and Boundaries

Produces one Markdown TPRD at an agreed path. By default, it proposes `<JIRA-key>-technical-prd.md` when a Jira ticket is supplied, or `technical-prd.md` otherwise, and confirms before writing. It covers the problem, value, scope, affected systems, dependencies, requirements, acceptance coverage, risks, rollout and customer impact, with sections merged or expanded as needed.

When this skill folder is present in the workspace at `skills/technical-prd-generation/`, the default location is its `outputs/` subfolder; otherwise it is the workspace root.

Each TPRD targets 500-900 words, including tables. The skill may exceed this target when needed to preserve requirements, verification or material risks, and flags the exception.

Risks, rollout and open decisions are presented in a combined table with owners.

The skill does not generate technical designs, implementation tasks or full stories, publish externally, or bootstrap pipeline metadata. Engineering design follows separately. `story-generation` additionally requires its established project structure and architecture outputs; a standalone TPRD is not a bootstrapped pipeline project.

Use `prd-generation` when customer-facing discovery and UX are central, or `platform-ticket-generation` for a single platform ticket.

## Files

| File | Purpose |
|------|---------|
| `SKILL.md` | Workflow, adaptive requirements guidance, review checks and calibration examples |

**Version:** 1.0.0
