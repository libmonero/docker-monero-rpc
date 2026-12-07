.DEFAULT_GOAL := help

NPROC ?=
PYTEST ?=
IMAGES ?= monero-daemon-rpc monero-wallet-rpc monero-wallet-light
BUILD_ARGS = $(if $(NPROC),--build-arg NPROC=$(NPROC))

.PHONY: help submodules update build test functional

help:
	@grep -E '^[a-z-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "%-12s %s\n", $$1, $$2}'

submodules: ## Initialize the submodules
	./bin/update_submodules.sh

update: ## Move monero-project to a monero-cpp release, e.g. make update TAG=v0.9.13
	./bin/update_monero_rpc.sh $(TAG)

build: ## Build the images, e.g. make build NPROC=1 IMAGES=monero-daemon-rpc
	set -e; for image in $(IMAGES); do docker build --target $$image $(BUILD_ARGS) -t $$image:default .; done

test: ## Run the pytest tests on the images of make build, e.g. make test PYTEST="tests/test_images.py -k daemon"
	./bin/pytest_tests.sh monero-daemon-rpc:default monero-wallet-rpc:default monero-wallet-light:default $(PYTEST)

functional: ## Run the functional tests of monero-project on the images of make build, e.g. make functional TESTS="uri wallet"
	./bin/extract_binaries.sh build/binaries monero-daemon-rpc:default monerod
	./bin/extract_binaries.sh build/binaries monero-wallet-rpc:default monero-wallet-rpc
	./bin/functional_tests.sh build/binaries $(TESTS)
