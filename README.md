# Monero RPC Docker

[![CI](https://github.com/libmonero/docker-monero-rpc/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/libmonero/docker-monero-rpc/actions/workflows/ci.yml)
[![Lint](https://github.com/libmonero/docker-monero-rpc/actions/workflows/lint.yml/badge.svg)](https://github.com/libmonero/docker-monero-rpc/actions/workflows/lint.yml)
[![Release](https://img.shields.io/github/v/release/libmonero/docker-monero-rpc?logo=github)](https://github.com/libmonero/docker-monero-rpc/releases)

[![Platforms](https://img.shields.io/badge/platforms-linux%2Famd64%20%7C%20linux%2Farm64-blue?logo=docker&logoColor=white)](#images)
[![License](https://img.shields.io/badge/license-MIT-green?logo=data:image/svg%2Bxml;base64,PHN2ZyBmaWxsPSIjZmZmIiB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxNiIgaGVpZ2h0PSIxNiIgdmlld0JveD0iMCAwIDE2IDE2Ij48cGF0aCBkPSJNOC43NS43NVYyaC45ODVjLjMwNCAwIC42MDMuMDguODY3LjIzMWwxLjI5LjczNmMuMDM4LjAyMi4wOC4wMzMuMTI0LjAzM2gyLjIzNGEuNzUuNzUgMCAwIDEgMCAxLjVoLS40MjdsMi4xMTEgNC42OTJhLjc1Ljc1IDAgMCAxLS4xNTQuODM4bC0uNTMtLjUzLjUyOS41MzEtLjAwMS4wMDItLjAwMi4wMDItLjAwNi4wMDYtLjAwNi4wMDUtLjAxLjAxLS4wNDUuMDRjLS4yMS4xNzYtLjQ0MS4zMjctLjY4Ni40NUMxNC41NTYgMTAuNzggMTMuODggMTEgMTMgMTFhNC40OTggNC40OTggMCAwIDEtMi4wMjMtLjQ1NCAzLjU0NCAzLjU0NCAwIDAgMS0uNjg2LS40NWwtLjA0NS0uMDQtLjAxNi0uMDE1LS4wMDYtLjAwNi0uMDA0LS4wMDR2LS4wMDFhLjc1Ljc1IDAgMCAxLS4xNTQtLjgzOEwxMi4xNzggNC41aC0uMTYyYy0uMzA1IDAtLjYwNC0uMDc5LS44NjgtLjIzMWwtMS4yOS0uNzM2YS4yNDUuMjQ1IDAgMCAwLS4xMjQtLjAzM0g4Ljc1VjEzaDIuNWEuNzUuNzUgMCAwIDEgMCAxLjVoLTYuNWEuNzUuNzUgMCAwIDEgMC0xLjVoMi41VjMuNWgtLjk4NGEuMjQ1LjI0NSAwIDAgMC0uMTI0LjAzM2wtMS4yODkuNzM3Yy0uMjY1LjE1LS41NjQuMjMtLjg2OS4yM2gtLjE2MmwyLjExMiA0LjY5MmEuNzUuNzUgMCAwIDEtLjE1NC44MzhsLS41My0uNTMuNTI5LjUzMS0uMDAxLjAwMi0uMDAyLjAwMi0uMDA2LjAwNi0uMDE2LjAxNS0uMDQ1LjA0Yy0uMjEuMTc2LS40NDEuMzI3LS42ODYuNDVDNC41NTYgMTAuNzggMy44OCAxMSAzIDExYTQuNDk4IDQuNDk4IDAgMCAxLTIuMDIzLS40NTQgMy41NDQgMy41NDQgMCAwIDEtLjY4Ni0uNDVsLS4wNDUtLjA0LS4wMTYtLjAxNS0uMDA2LS4wMDYtLjAwNC0uMDA0di0uMDAxYS43NS43NSAwIDAgMS0uMTU0LS44MzhMMi4xNzggNC41SDEuNzVhLjc1Ljc1IDAgMCAxIDAtMS41aDIuMjM0YS4yNDkuMjQ5IDAgMCAwIC4xMjUtLjAzM2wxLjI4OC0uNzM3Yy4yNjUtLjE1LjU2NC0uMjMuODY5LS4yM2guOTg0Vi43NWEuNzUuNzUgMCAwIDEgMS41IDBabTIuOTQ1IDguNDc3Yy4yODUuMTM1LjcxOC4yNzMgMS4zMDUuMjczczEuMDItLjEzOCAxLjMwNS0uMjczTDEzIDYuMzI3Wm0tMTAgMGMuMjg1LjEzNS43MTguMjczIDEuMzA1LjI3M3MxLjAyLS4xMzggMS4zMDUtLjI3M0wzIDYuMzI3WiIvPjwvc3ZnPg%3D%3D)](https://github.com/libmonero/docker-monero-rpc/blob/main/LICENSE)

> [!WARNING]
>
> Work in progress. This is currently under maintenance and unfunded, expect bugs and breaking changes.

Dockerized `monerod`, `monero-wallet-rpc` and the [monero-lws](https://github.com/vtnerd/monero-lws) light wallet server built from [woodser/monero](https://github.com/woodser/monero) source fork, for running the RPC servers used by [monero-cpp](https://github.com/woodser/monero-cpp), [monero-python](https://github.com/libmonero/monero-python), [monero-java](https://github.com/woodser/monero-java) and [monero-ts](https://github.com/woodser/monero-ts).

* Separate `monerod`, `monero-wallet-rpc` and `monero-wallet-light` images built from a single Dockerfile.
* Builds for `linux/amd64` and `linux/arm64`.
* Meant for development and testing against regtest or mainnet.

## Images

| Image | Binary | Default ports |
|-------|--------|---------------|
| `monero-daemon-rpc` | `monerod` | `18080` p2p, `18081` rpc |
| `monero-wallet-rpc` | `monero-wallet-rpc` | `18083` rpc |
| `monero-wallet-light` | `monero-lws-daemon`, `monero-lws-admin` | `8443` rest |

## Documentation

* [Building](docs/building.md)
* [Usage](docs/usage.md)
* [Releases](docs/releases.md)
* [Security](docs/security.md)
* [Tests](docs/testing.md), with a regtest [compose file](examples/regtest/docker-compose.yml)
* [Compose example](examples/docker-compose.yml) with a node and a wallet

## Related projects

* [monero-cpp](https://github.com/woodser/monero-cpp)
* [monero-python](https://github.com/libmonero/monero-python)
* [monero-java](https://github.com/woodser/monero-java)
* [monero-ts](https://github.com/woodser/monero-ts)
* [monero-csharp](https://github.com/libmonero/monero-csharp)

## Credits

Thanks to [@sethforprivacy](https://github.com/sethforprivacy) and [@lalanza808](https://github.com/lalanza808), this project started from their work:

* [simple-monerod-docker](https://github.com/sethforprivacy/simple-monerod-docker): the static build on Alpine, the healthcheck, the smoke tests and the build and publish workflows.
* [docker-monero-node](https://github.com/lalanza808/docker-monero-node): the images the tests of monero-python and monero-java have been using, and the compose files with log rotation and variables.

Parts of both were adapted under their MIT licenses, see [NOTICE](NOTICE).

## License

This project is licensed under MIT.

## Donations

If this project has been valuable to you, please consider donating to support its continued development. 🙏

<p align="center">
	<code>XMR</code><br>
	<img src="donate.png" style="margin-top: 5px" width="115" height="115"/><br>
	<code>85S2XbtTD6nLSt31YYLZuT1uzToXv1tGBHb2NQM6xKGKjjH3e1ZAjRGepUKYnd3Rc4HMG2ZUrQ8zzArd7dSwdyH55HxPKGD</code>
</p>
