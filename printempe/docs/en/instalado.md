# Installation

[Esperante](../eo/instalado.md) · [README](../../README.md)

This guide is intended for the person installing the application. The same software can be used for multiple independent events.

## System requirements

- A web server with PHP 8.2 or newer. The application is used with Apache and the supplied `.htaccess` files.
- PHP cURL extension to retrieve the online ICS calendar.
- PHP GD extension to generate application icons from an uploaded PNG image.
- Command-line PHP, Bash and `realpath` for user management.
- HTTPS for production administration; HTTP is allowed only on the local PHP development server via the local machine.
- A modern browser with JavaScript and an internet connection to load external libraries.

No database server is required.

Check the local PHP version and required extensions:

```bash
php -v
php -m | grep -Ei '^(curl|gd)$'
```

Command-line PHP and the web server's PHP may have different settings. Check both environments.

## Directory structure

For example, if the main web root is `retejo/` and the installation is named `evento/`:

```text
web/
├── retejo/                 (public web root)
│   └── evento/             (application)
│       ├── admin/
│       ├── config.json
│       ├── kategorioj.json
│       └── index.html
└── evento-private/        (private data)
```

The private directory is determined automatically from the name and location of the installation: it is a sibling of the application's parent directory, not inside the application itself. It must remain outside the public web root and Git repository. Do not use symbolic links for it.

Each installation requires its own private directory. Do not publish private data on GitHub.

## First installation

1. Copy the complete application to the desired directory, including hidden `.htaccess` files.
2. Ensure the web server can read the application and write to the application directory to save JSON settings. Do not grant world-write permissions (777).
3. Create the first administrator from the application's main directory:

```bash
bash admin/uzantoj.sh
```

The script creates the private directory and required private files if they do not already exist. See [User management](uzantadministrado.md).

4. In a web browser, open the administration interface at `admin/index.php`, relative to the application's base URL.
5. Configure the event name, public ICS URL, time zone, dates, languages, responsible organisation, legal notice, source code link, categories and, if desired, the application icon.
6. Check the public programme, search, colours, personal programme and print versions.

## Local testing

From the application's public parent directory (e.g. `retejo/`, not `web/`), start:

```bash
php -S localhost:8000
```

If the application directory is named `evento`, open:

- Programme: `http://localhost:8000/evento/`
- Administration: `http://localhost:8000/evento/admin/index.php`
- Manifest: `http://localhost:8000/evento/manifest.php`

The trailing slash in the programme URL matters for relative links. The PHP development server does not apply the Apache rules in `.htaccess`; use it only for local testing, not production.

## Deployment to a hosting provider

Enable PHP with cURL and GD in the hosting environment. Use HTTPS and ensure Apache applies the supplied `.htaccess` files, especially the access restrictions in `admin/` and `php/`. Check that internal PHP code and the user management scripts cannot be accessed publicly.

If shell access is unavailable, you can create administrator accounts locally and transfer the private directory using a secure file transfer method. For a new installation, create separate accounts rather than reusing active sessions from another installation.

The PHP process must be able to read and write the private data. After copying, check ownership and permissions. Private directories must be accessible only to the relevant system user (700), and private files only to that user (600).

From the application's main directory, the following example restores private permissions for an installation named `evento`:

```bash
find ../../evento-private -type d -exec chmod 700 {} +
find ../../evento-private -type f -exec chmod 600 {} +
```

In a graphical FTP/SFTP client, apply 700 to directories and 600 to files. Do not apply 600 to directories.

## Creating another installation

Copy only the application directory and give it a new unique name. The installation identifier and private directory name are determined automatically from that name.

Create the first administrator in the new installation and change the settings through the administration interface. No JavaScript or PHP modifications are needed to adapt the application to a different event.

## Updates and backups

Before updating, back up the application directory and the private directory. Preserve the installation's settings (`config.json`, `kategorioj.json`), private accounts and any custom application icon. Do not replace these with the settings of another installation.

The administration interface retains previous versions of changed settings in the private directory. This is not a substitute for complete backups. Avoid concurrent administration during data transfer or restoration.

After updating, check the public and administration interfaces, manifest and application icons. Also check write permissions and access restrictions on the server. The dynamic manifest is `manifest.php`; the old static `manifest.webmanifest` is no longer needed.
