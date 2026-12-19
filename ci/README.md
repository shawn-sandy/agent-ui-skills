# ci/

`package-lock.json` here is the lockfile for continuous integration only.

The plugin ships without a root lockfile: a plugin install copies the repository, and a
root `package-lock.json` would travel with it for no use. The root `.gitignore` ignores
`/package-lock.json` for that reason. CI still needs every run on the same commit to
install the same dependency versions, so `.github/workflows/check.yml` copies this file
to the root and runs `npm ci`. The same file keys the npm cache.

## Regenerate it

Do this whenever `package.json` dependencies change. `npm ci` fails when the two
disagree, so CI catches a stale lockfile.

```
rm -rf /tmp/auk-lockgen && mkdir /tmp/auk-lockgen
cp package.json /tmp/auk-lockgen/
(cd /tmp/auk-lockgen && npm install --package-lock-only --ignore-scripts)
cp /tmp/auk-lockgen/package-lock.json ci/package-lock.json
```

Working in a scratch directory keeps a root `package-lock.json` and `node_modules` out
of the checkout. The Playwright browser cache in CI is keyed on the `@playwright/test`
version locked here, so a Playwright upgrade downloads a fresh browser once.
