# Releases

The images are published to `ghcr.io/libmonero/monero-daemon-rpc`, `ghcr.io/libmonero/monero-wallet-rpc` and `ghcr.io/libmonero/monero-wallet-light`, with the same tags.

## Tags

A release is a git tag `vX.Y.Z.W-N`: `X.Y.Z.W` is the Monero version of the submodule and `N` the release of this project for it, starting at 1. A change in the images without a new Monero is a new `N`, so the number is never left out.

| Tag | Moves |
|-----|-------|
| `v0.18.5.4-1` | never |
| `v0.18.5.4` | to the highest release of that Monero version |
| `latest` | to the highest release |
| `master` | with every push to `main`, tested but not released |

Use a full tag, `v0.18.5.4-1`, when the tests need the same Monero every time.

## Releasing

```bash
./bin/update_monero_rpc.sh v0.9.13   # only for a new Monero
./bin/next_tag.sh                    # v0.18.5.4-2
git tag v0.18.5.4-2
git push <libmonero remote> v0.18.5.4-2
```

Pushing the tag runs [Release](../.github/workflows/release.yml), which calls [Publish](../.github/workflows/publish.yml) and then drafts a GitHub release with the binaries. Publish the draft when it looks right.

* Publish checks that the tag matches the submodule, waits for the [Test](../.github/workflows/test.yml) run of the commit, builds the three images for `linux/amd64` and `linux/arm64`, tests the pushed images with `tests/test_images.py`, scans them with Trivy, tags and signs them. The tags are only created when the tests and, for a release, the scans pass. The Alpine packages are upgraded in every run, not taken from the cache. The OpenSSL linked into the binaries is the one of the cached build stage: when the tests find it older than the one of the image, raise `OPENSSL_VERSION` in [install_dependencies.sh](../bin/install_dependencies.sh). A push to `main` runs it alone, for `master`.
* [Scan](../.github/workflows/scan.yml) scans `master` again every week, because new vulnerabilities show up after an image is published. It fails when a fix exists, rebuild by pushing to `main`.

Protect the `v*` tags with a ruleset, a published tag should not be moved.

## Verifying

The images are signed with cosign, keyless:

```bash
cosign verify ghcr.io/libmonero/monero-daemon-rpc:v0.18.5.4-1 \
  --certificate-identity-regexp '^https://github.com/libmonero/docker-monero-rpc/\.github/workflows/publish\.yml@' \
  --certificate-oidc-issuer https://token.actions.githubusercontent.com
```

The signing job is in Publish, also for a release.

The archives of the release have a `SHA256SUMS` file.

## First release

The first push creates the packages, private at first: make each one public from its settings page. The workflow asks for the permissions it needs by itself, the default of the repository does not matter.
