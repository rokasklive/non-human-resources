#!/bin/sh
# Changes the version of opengrok-go-mcp that the plugin starts. It must be released.
set -eu
case "${1:-}" in
v[0-9]*.[0-9]*.[0-9]*) ;;
*) echo "usage: $0 v1.2.3" >&2; exit 2 ;;
esac
cd "$(dirname "$0")/../plugins/opengrok/bin"
sums=$(curl -fsSL "https://github.com/rokasklive/opengrok-go-mcp/releases/download/$1/checksums.txt")
echo "$sums" | grep -v '\.sbom\.json$' >checksums.txt
echo "$1" >VERSION
