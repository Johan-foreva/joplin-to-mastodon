# Joplin to Mastodon

A Joplin desktop plugin for publishing notes to Mastodon-compatible servers, including Glitch-Soc.

# [Инструкция по установке и настройке на русском](https://github.com/Johan-foreva/joplin-to-mastodon/blob/main/INSTALL_RU.md)

## Features

- Publish the currently selected note from the Joplin note toolbar.
- Configure the server URL and application access token.
- Choose post visibility: public, unlisted, private, or direct.
- Schedule posts for later publication using the server's scheduling queue.
- Send the note body as Markdown without modifying its contents.
- Use the Glitch-Soc `content_type=text/markdown` extension.
- Display publication errors and the resulting post URL.

## Requirements

- Joplin Desktop 3.0.0 or later.
- A Mastodon-compatible server.
- An application access token with the `write:statuses` scope.

**Note:** Markdown support through `content_type=text/markdown` is a Glitch-Soc extension. Other Mastodon-compatible servers may not support it.

## Installation

1. Download the latest `.jpl` file from the project's [GitHub Releases](https://github.com/Johan-foreva/joplin-to-mastodon/releases).
2. In Joplin, open **Tools → Options → Plugins**.
3. Select **Install from file** and choose the downloaded `.jpl` file.

## Configuration

Open **Tools → Options → Mastodon**.

1. Enter the server origin, for example `https://example.social` (without a path).
2. Enter an application access token with the `write:statuses` scope.

Keep your access token private. Do not share it or commit it to the repository.

## Building from source

Clone the repository and install dependencies:

```bash
git clone https://github.com/Johan-foreva/joplin-to-mastodon.git
cd joplin-to-mastodon
npm install
npm run dist
```

The resulting `.jpl` package will be available in the `publish` directory.

## API behaviour

The plugin sends a `POST` request to `/api/v1/statuses` with these fields:

- `status` — the note body, unchanged.
- `visibility` — the selected visibility.
- `content_type=text/markdown` — Glitch-Soc Markdown extension.
- `scheduled_at` — UTC ISO 8601 timestamp, included only for scheduled posts.

Scheduled posts are handled by the server. The plugin does not maintain its own scheduling queue.

## Limitations

- Desktop only.
- Publishes the note body, not the note title.
- Does not upload images or other note resources as media attachments.
- Does not manage or edit scheduled posts after submission.
- Does not validate the access token when saving settings; authentication is checked when publishing.

## License

MLP 2.0 
