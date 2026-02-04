#!/bin/bash
NAMESPACE="${1:-codebase_b734_app}"
docker build -t "$NAMESPACE" .