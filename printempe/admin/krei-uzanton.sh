#!/usr/bin/env bash
set -euo pipefail

script_dir="$(dirname "$(realpath "$0")")"

case "${1:-}" in
    '') action=create ;;
    --change-password) action=change ;;
    --remove) action=remove ;;
    --list) exec php "$script_dir/krei-uzanton.php" list ;;
    *)
        printf '%s\n' 'Uzo: krei-uzanton.sh [--list | --change-password | --remove]' >&2
        exit 1
        ;;
esac

read -r -p 'Uzantnomo: ' username

if [[ "$action" != remove ]]; then
    read -r -s -p 'Pasvorto (12–72 bajtoj): ' password
    printf '\n'
    read -r -s -p 'Ripetu la pasvorton: ' confirmation
    printf '\n'

    if [[ "$password" != "$confirmation" ]]; then
        printf '%s\n' 'La pasvortoj ne kongruas.' >&2
        exit 1
    fi
fi

case "$action" in
    create) question='Krei novan administran konton?' ;;
    change) question='Ŝanĝi la pasvorton de ĉi tiu administranto?' ;;
    remove) question='Forigi ĉi tiun administranton?' ;;
esac
read -r -p "$question [j/N] " answer
if [[ "$answer" != j && "$answer" != J ]]; then
    exit 0
fi

if [[ "$action" == remove ]]; then
    php "$script_dir/krei-uzanton.php" "$action" "$username"
else
    printf '%s\n' "$password" | php "$script_dir/krei-uzanton.php" "$action" "$username"
    unset password confirmation
fi
