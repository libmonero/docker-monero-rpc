#!/bin/sh

# install monero-project build dependencies on alpine (static build)
set -e

# the lowest openssl of alpine to link, raising it installs a newer one: the cache keeps the packages of this layer
OPENSSL_VERSION=3.5.10-r0
EXPAT_VERSION=2.11.0
EXPAT_TAG=R_2_11_0
EXPAT_SHA256=e4fad0deffe151dbb4ba23226211a4c607765bebfbe02772db3644a928482777
ZEROMQ_VERSION=4.3.4
ZEROMQ_SHA256=c593001a89f5a85dd2ddf564805deb860e02471171b3f204944857336295c3e5
UNBOUND_VERSION=1.26.2
UNBOUND_SHA256=d8ee7aa6bbb3ff1be7d9e57637d0d0ec2f18273a8efff1a0afe2c665858b96f7
NPROC=${NPROC:-$(nproc)}

retry apk add --no-cache \
    bison boost-atomic boost-chrono boost-date_time boost-dev boost-filesystem \
    boost-program_options boost-random boost-regex boost-serialization boost-static \
    boost-system boost-thread ca-certificates ccache cmake eudev-dev file flex g++ git \
    libsodium-dev libsodium-static libusb-dev linux-headers make miniupnpc-dev \
    "openssl-dev>=${OPENSSL_VERSION}" "openssl-libs-static>=${OPENSSL_VERSION}" \
    pcsc-lite-dev pkgconf protobuf-dev rapidjson-dev wget

# static libs built from source, built with -fPIC to match monero-project
export CFLAGS='-fPIC'
export CXXFLAGS='-fPIC'
cd /tmp

retry wget -O "expat-${EXPAT_VERSION}.tar.bz2" "https://github.com/libexpat/libexpat/releases/download/${EXPAT_TAG}/expat-${EXPAT_VERSION}.tar.bz2"
echo "${EXPAT_SHA256}  expat-${EXPAT_VERSION}.tar.bz2" | sha256sum -c
tar -xf "expat-${EXPAT_VERSION}.tar.bz2"
(cd "expat-${EXPAT_VERSION}" &&
    ./configure --enable-static --disable-shared --with-pic --prefix=/usr &&
    make -j"${NPROC}" && make install)

retry wget -O "unbound-${UNBOUND_VERSION}.tar.gz" "https://www.nlnetlabs.nl/downloads/unbound/unbound-${UNBOUND_VERSION}.tar.gz"
echo "${UNBOUND_SHA256}  unbound-${UNBOUND_VERSION}.tar.gz" | sha256sum -c
tar xzf "unbound-${UNBOUND_VERSION}.tar.gz"
(cd "unbound-${UNBOUND_VERSION}" &&
    ./configure --enable-static --disable-shared --with-pic --prefix=/usr \
        --with-libexpat=/usr --with-ssl=/usr --with-libevent=no --with-pthreads \
        --with-libunbound-only --without-pyunbound --without-pythonmodule --disable-flto &&
    make -j"${NPROC}" && make install)

retry wget -O "zeromq-${ZEROMQ_VERSION}.tar.gz" "https://github.com/zeromq/libzmq/releases/download/v${ZEROMQ_VERSION}/zeromq-${ZEROMQ_VERSION}.tar.gz"
echo "${ZEROMQ_SHA256}  zeromq-${ZEROMQ_VERSION}.tar.gz" | sha256sum -c
tar xzf "zeromq-${ZEROMQ_VERSION}.tar.gz"
(cd "zeromq-${ZEROMQ_VERSION}" &&
    ./configure --enable-static --disable-shared --with-pic --prefix=/usr --with-libsodium \
        --disable-Werror --disable-libbsd --without-docs &&
    make -j"${NPROC}" && make install)

rm -rf /tmp/expat-* /tmp/unbound-* /tmp/zeromq-*
