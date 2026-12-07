#!/usr/bin/env bash

# usage: scan_images.sh [tag]
# scans the published images, master by default, as .github/workflows/scan.yml does
set -euo pipefail

TAG=${1:-master}
TRIVY=aquasec/trivy:0.70.0@sha256:be1190afcb28352bfddc4ddeb71470835d16462af68d310f9f4bca710961a41e

status=0
for image in monero-daemon-rpc monero-wallet-rpc monero-wallet-light; do
    # the database of the vulnerabilities is kept in the volume
    docker run --rm -v trivy-cache:/root/.cache "$TRIVY" image --image-src remote --scanners vuln \
        --severity CRITICAL,HIGH --ignore-unfixed --exit-code 1 "ghcr.io/libmonero/$image:$TAG" || status=1
done
exit $status
