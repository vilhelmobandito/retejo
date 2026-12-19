# User management

[Esperante](../eo/uzantadministrado.md) · [README](../../README.md)

Administrator accounts are created from the command line. Run the following commands from the application's main directory (the one containing `admin/`).

## Create a user

```bash
bash admin/uzantoj.sh
```

Enter the username, then enter the password twice. Confirm creation with `j`. The private directory is created automatically if it does not already exist. Additional users are added to the same installation's private directory.

## List users

```bash
bash admin/uzantoj.sh --list
```

## Change a user's password

```bash
bash admin/uzantoj.sh --change-password
```

All previous logins of that user on all devices are invalidated. Other users' accounts and sessions are unaffected.

## Remove a user

```bash
bash admin/uzantoj.sh --remove
```

Enter the username and confirm with `j`. All previous logins of that user are invalidated. The last administrator cannot be removed.

## Notes

- When the script asks for confirmation with `[j/N]`, type `j` (Esperanto for yes). Press Enter without entering `j` to cancel the operation.
- All users have the same administrative permissions. Prefer a separate account for each administrator.
- Usernames must be 1 to 80 characters long, using letters, digits or the characters `_`, `.`, `@` and `-`.
- Passwords must be 12 to 72 bytes long (not necessarily 12 to 72 characters).
- Passwords are stored as cryptographic hashes in `uzantoj.json`, not readable text. Do not edit the file manually to change passwords.
- The private directory must remain outside the public web root and Git repository. See [Installation](instalado.md).
- A separate account is not needed for each device used by the same person.

## Simultaneous sessions

The same user can log in simultaneously on multiple devices or browsers. Multiple different users can also administer the application at the same time.

Logging out in one browser does not invalidate independent sessions in other browsers or devices. The remember-me cookie, when selected, is valid for 180 days and is renewed during active use of the administration interface.

The application protects saved settings against overwriting by outdated forms. See [Administration](administrado.md#concurrent-editing) for details.
