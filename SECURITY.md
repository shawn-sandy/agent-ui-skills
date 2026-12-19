# Security policy

## Reporting a vulnerability

Report a vulnerability privately through GitHub's private vulnerability reporting:
open the **Security** tab of
[shawn-sandy/auk](https://github.com/shawn-sandy/auk/security) and choose
**Report a vulnerability**. That opens a draft security advisory only the maintainer
can see. Please do not open a public issue or pull request for a vulnerability.

Include the skill or file affected, what an attacker could do, and the steps or the
prompt that reproduce it.

## Scope

- The skill references under `skills/` and the code an agent emits from them - for
  example markup, CSS or JavaScript built from a reference that opens an injection
  path, breaks an accessibility guarantee in a way that harms users, or loads a
  resource the reference says it never loads.
- The repository's GitHub Actions workflows under `.github/workflows/`.
- The plugin and marketplace manifests.

Out of scope: vulnerabilities in a consuming project's own code that the references
did not produce, and in the agents or vendors that load the skills.

## Supported versions

| Version | Supported |
| --- | --- |
| Latest 0.x release | Yes, until 1.0.0 ships |
| Older 0.x releases | No |

From 1.0.0, the latest major version receives security fixes.
