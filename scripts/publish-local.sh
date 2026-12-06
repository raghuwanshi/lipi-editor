#!/usr/bin/env bash
set -euo pipefail

# Default configuration values
DEFAULT_SRC_DIR="dist/lipi-editor/browser"
DEFAULT_DST_DIR="../raghuwanshi.github.io/lipi-editor/"

# Initialize variables with defaults
src_dir="$DEFAULT_SRC_DIR"
dst_dir="$DEFAULT_DST_DIR"
path_set=false

usage() {
    cat <<EOF
Usage: $(basename "$0") [OPTIONS] [PATH]

Description:
  Builds the NPM project and copy the results to PATH after cleaning it for Git commit.

Arguments:
  PATH                    Target directory (default: $DEFAULT_DST_DIR)

Options:
  -h, --help              Display this help message and exit

Examples:
  $(basename "$0") ../product-git-path
EOF
}

# Parse command-line arguments
while [[ $# -gt 0 ]]; do
    case "$1" in
        -h|--help)
            usage
            exit 0
            ;;
        --)
            shift
            break
            ;;
        -*)
            echo "Error: Unknown option '$1'" >&2
            echo "Run '$(basename "$0") --help' for usage." >&2
            exit 1
            ;;
        *)
            if [[ "$path_set" == true ]]; then
                echo "Error: Unexpected extra argument '$1'" >&2
                exit 1
            fi
            target_path="$1"
            path_set=true
            shift
            ;;
    esac
done

# Handle any remaining positional arguments after '--'
if [[ $# -gt 0 ]]; then
    if [[ "$path_set" == true ]]; then
        echo "Error: Unexpected extra argument '$1'" >&2
        exit 1
    fi
    target_path="$1"
    path_set=true
    shift
fi


# 1. Verify destination folder exists
if [ ! -d "$dst_dir" ]; then
  echo "Error: Destination folder '$dst_dir' not found." >&2
  exit 1
fi

# 2. Run production build
echo "Building production bundle..."
npm run build:production

# 3. Verify build output exists before wiping destination
if [ ! -d "$src_dir" ]; then
  echo "Error: Build output '$src_dir' not found." >&2
  exit 1
fi

# 4. Clean old hashed files and copy fresh build
echo "Publishing to $dst_dir..."
rm -rf "${dst_dir:?}"/*
cp -r "$src_dir"/* "$dst_dir"/

echo "Done! Ready to commit and push from $dst_dir."

