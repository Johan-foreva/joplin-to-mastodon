import joplin from 'api';
import { ToolbarButtonLocation } from 'api/types';
import { registerSettings, SETTING_SERVER, SETTING_TOKEN } from './settings';
import { publishStatus } from './mastodonApi';
import { showPublishDialog } from './publishDialog';

const COMMAND_NAME = 'publishCurrentNoteToMastodon';

async function showError(message: string): Promise<void> {
    await joplin.views.dialogs.showMessageBox(`Mastodon: ${message}`);
}

async function publishCurrentNote(): Promise<void> {
    try {
        const note = await joplin.workspace.selectedNote();

        if (!note) {
            await showError('No note is currently selected.');
            return;
        }

        const body = note.body || '';
        if (!body.trim()) {
            await showError('The selected note is empty.');
            return;
        }

        const serverUrl = String(await joplin.settings.value(SETTING_SERVER) || '').trim();
        const accessToken = String(await joplin.settings.value(SETTING_TOKEN) || '').trim();

        if (!serverUrl || !accessToken) {
            await showError(
                'Configure the server URL and application access token in Tools → Options → Mastodon.',
            );
            return;
        }

        const publishOptions = await showPublishDialog();
        if (!publishOptions) {
            return;
        }

        const response = await publishStatus({
            serverUrl,
            accessToken,
            status: body,
            visibility: publishOptions.visibility,
            scheduledAt: publishOptions.scheduledAt,
        });

        if (publishOptions.scheduledAt) {
            await joplin.views.dialogs.showMessageBox(
                `Post scheduled successfully.\n\nScheduled for: ${publishOptions.scheduledAt}`,
            );
        } else {
            const message = response.url
                ? `Post published successfully.\n\n${response.url}`
                : 'Post published successfully.';
            await joplin.views.dialogs.showMessageBox(message);
        }
    } catch (error) {
        await showError(error instanceof Error ? error.message : String(error));
    }
}

joplin.plugins.register({
    onStart: async () => {
        await registerSettings();

        await joplin.commands.register({
            name: COMMAND_NAME,
            label: 'Publish note to Mastodon',
            iconName: 'fas fa-share-alt',
            execute: publishCurrentNote,
        });

        await joplin.views.toolbarButtons.create(
            'publishNoteToMastodonButton',
            COMMAND_NAME,
            ToolbarButtonLocation.NoteToolbar,
        );
    },
});
