# Ensure bun and bunx are on PATH when Git hooks run from GUI clients without shell profiles.
if ! command -v bun >/dev/null 2>&1 || ! command -v bunx >/dev/null 2>&1; then
  for dir in \
    "${BUN_INSTALL:-$HOME/.bun}/bin" \
    "$HOME/.local/share/mise/shims" \
    "$HOME/.asdf/shims" \
    "$HOME/.proto/shims" \
    "$HOME/.volta/bin" \
    "/opt/homebrew/bin" \
    "/usr/local/bin" \
    "$HOME/.local/bin"; do
    if [ -x "$dir/bun" ] || [ -x "$dir/bun.exe" ]; then
      case ":$PATH:" in
        *":$dir:"*) ;;
        *) PATH="$dir:$PATH" ;;
      esac
      export PATH
      break
    fi
  done
fi
