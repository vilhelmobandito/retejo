# Administration

[Esperante](../eo/administrado.md) · [README](../../README.md)

The administration interface allows you to configure the application without editing its source code. The events themselves are managed in an external calendar.

## Logging in and out

Open `admin/index.php` relative to the application's public URL. Enter the username and password assigned by the installer.

Select **Keep me logged in** to remain logged in after closing the browser. Use this option only on a trusted device. Log out when you finish working on a shared computer.

There is no public registration. To create or manage accounts, see [User management](uzantadministrado.md).

## General settings

- **Event name:** name used in the public interface and web app manifest.
- **Calendar URL (ICS):** public HTTPS link to the external calendar. The host must have a public IPv4 address. Do not enter a private or secret subscription link: the address is visible to visitors.
- **Time zone:** time zone of the event.
- **Start and end dates:** the date range of the programme. Use `dd.mm.yyyy` (day, month, year); the end date cannot be earlier than the start date.
- **Refresh interval:** interval for checking the calendar, between 30 and 86,400 seconds. For example, 300 seconds equals 5 minutes.
- **Activity descriptions:** set separate character limits for computers and mobile phones, beyond which “Read more…” appears. The default values are 270 and 200 respectively. Enter 0 to always display the full description.
- **Languages:** select the public interface language and administration language separately. Esperanto, English, Spanish and German are available. The selection does not depend on the browser language; ICS calendar contents are not translated.
- **Responsible organisation and legal notice:** information about organisation and responsibility for content, separate from the technical implementation and software licence.
- **Source code URL:** link to the source code of the software in use.

Save the changes using the corresponding button. Settings are stored in `config.json`.

## Categories

Categories determine the colours of activities according to the beginning of their titles.

1. Add a category or edit an existing category.
2. Enter a name for internal identification and one or more prefixes, each on a separate line.
3. Choose background and text colours separately for light and dark modes.
4. The preview displays example text with the selected colours. Use a hexadecimal code (e.g. `#8e24aa`), the colour picker or, if supported by your browser, the screen colour picker.
5. The default text colour option uses the interface's default colour instead of a custom text colour.
6. The always-visible option displays matching activities in the personal programme even without a star.
7. Save the changes.

For example, a category named `Lecture` with prefix `L:` matches the title `L: Introduction`. The category name itself does not affect matching.

Matching is case-insensitive. The longest matching prefix has priority. If several categories have the same matching prefix, the first in the list applies. Use the arrow buttons to reorder categories. Removing a category does not remove events from the external calendar.

In the separate **All-day events** section, choose the general colours for all-day events, separately for light and dark modes.

Categories are stored in `kategorioj.json`.

## Application icon

The application icon tab displays the current icons and a preview of a new image.

- Upload a square PNG image measuring 512 to 2048 pixels on each side, with a maximum size of 2 MB.
- Check the preview and save. The required PNG sizes (120, 180, 192 and 512 pixels), multi-size ICO and SVG representation are supplied automatically. The SVG representation embeds a raster image; it does not automatically trace vector outlines.
- Use the restore-original option to return to the icons supplied with the application.

Uploading and generating icons requires PHP GD. Custom icons are stored in the private directory and served to the public interface through `favicon.php`. Browsers may temporarily display an old cached icon.

## Simultaneous sessions

- Multiple users can log in and administer the application simultaneously.
- The same user can log in on multiple devices or browsers.
- Logging out in one browser does not terminate independent sessions in other browsers or devices.
- Changing a password or removing a user invalidates all previous sessions of that user.
- The remember-me cookie is valid for 180 days, and its validity is renewed during active use of the administration interface.

## Concurrent editing

The system uses a write lock and settings revision checks to protect previously saved changes against accidental overwriting.

If another administrator saves changes in the same section while you are editing, the system detects the conflict and prevents outdated data from being saved. Review the current values and reapply your changes.

This protection applies to general settings, categories and the application icon.

## Troubleshooting

- If the administration interface is unavailable, ask the installer to check the private directory and its permissions.
- After an incorrect login, wait for the indicated time before trying again.
- If settings cannot be saved, check the indicated fields. If the problem persists, contact the installer.
- If the programme does not display events, check the public ICS URL, date range and time zone. The server must be able to retrieve the calendar.
