---
name: project-audit
description: Audit a repository against its existing rules and acceptance evidence, producing revision-bound findings without changing the target. Use for an explicit project or governance audit.
metadata:
  status: active
---
# Project audit
## Input
The repository, requested audit scope and available acceptance criteria. Keep project-specific rules and owner authorization boundaries authoritative.
## Procedure
1. Record the checked-out Git revision and dirty files without modifying them. Read AGENTS.md, INDEX.md and current status, then follow the index only to requirements, decisions and evidence relevant to this audit.
2. Build a short criterion list from those existing sources. Separate declared rules, configured controls, executed checks and verified outcomes. File presence alone proves none of the latter three.
3. Inspect the smallest relevant diff or implementation and run authorized read-only checks. Avoid credentials, personal data and productive writes; use synthetic data when a probe is necessary. Preserve commands, exit codes and revision-bound observations.
4. Classify each criterion PASS, FAIL, PARTIAL, UNKNOWN or NOT APPLICABLE. A failed environment prerequisite is not an application failure or a passed test. Identify the exact missing evidence, severity and practical remediation.
## Output
Return a criterion/findings table with revision, paths, commands, observations and remaining gates. Keep observed facts separate from inference. Save a report only to the authorized output location; never modify the audited target through this skill.
## Stop conditions
If required evidence, repository access or authorization is missing, report that limit. Do not expand the audit, repair production or declare acceptance on the owner's behalf.
