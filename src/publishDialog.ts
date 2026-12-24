
import joplin from 'api';
import type { PostVisibility } from './mastodonApi';

export interface PublishDialogResult {
    visibility: PostVisibility;
    scheduledAt?: string;
}

const DIALOG_ID = 'mastodonPublishDialog';
let dialogId: string | null = null;

function getDefaultScheduledDateTime(): string {
    const date = new Date(
        Math.ceil((Date.now() + 10 * 60 * 1000) / 60000) * 60000
    );

    const pad = (value: number) => String(value).padStart(2, '0');

    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export async function showPublishDialog(): Promise<PublishDialogResult | null> {
    const dialogs = joplin.views.dialogs;

    // Create the dialog only once.
    if (!dialogId) {
        const newDialogId = await dialogs.create(DIALOG_ID);

        await dialogs.setFitToContent(newDialogId, true);

        await dialogs.setButtons(newDialogId, [
            { id: 'submit', title: 'Send' },
            { id: 'cancel', title: 'Cancel' },
        ]);

        dialogId = newDialogId;
    }

    const activeDialogId = dialogId;

    if (!activeDialogId) {
        throw new Error('Could not initialize the publication dialog.');
    }

    // Refresh HTML on every opening to update the default date and time.
    const defaultScheduledAt = getDefaultScheduledDateTime();

    await dialogs.setHtml(activeDialogId, `
        <div style="min-width: 360px; padding: 8px 12px; font-family: sans-serif;">
            <form name="publishForm">
                <fieldset style="border: 0; padding: 0; margin: 0 0 18px;">
                    <legend style="font-weight: 600; margin-bottom: 10px;">
                        Visibility
                    </legend>

                    <label style="display: block; margin: 7px 0;">
                        <input type="radio" name="visibility" value="public" checked>
                        Public
                    </label>
                    <label style="display: block; margin: 7px 0;">
                        <input type="radio" name="visibility" value="unlisted">
                        Unlisted
                    </label>
                    <label style="display: block; margin: 7px 0;">
                        <input type="radio" name="visibility" value="private">
                        Followers only
                    </label>
                    <label style="display: block; margin: 7px 0;">
                        <input type="radio" name="visibility" value="direct">
                        Direct
                    </label>
                    <p style="font-size: 0.85em; opacity: 0.75; margin: 8px 0 0;">
                        Direct posts are addressed<br>to mentioned users;<br>they are not
                        arbitrary private messages.
                    </p>
                </fieldset>

                <fieldset style="border: 0; border-top: 1px solid var(--joplin-divider-color);
                                padding: 14px 0 0; margin: 0;">
                    <legend style="font-weight: 600; padding-top: 8px;">
                        Scheduling
                    </legend>

                    <label style="display: flex; align-items: center; gap: 8px; margin: 8px 0 12px;">
                        <input type="checkbox" name="scheduled" value="1">
                        Schedule this post
                    </label>

                    <label for="scheduledAt" style="display: block; margin-bottom: 6px;">
                        Publication date and time (local)
                    </label>
                    <input
                        id="scheduledAt"
                        type="datetime-local"
                        name="scheduledAt"
                        value="${defaultScheduledAt}"
                        style="box-sizing: border-box; width: 100%;"
                    >
                    <p style="font-size: 0.85em; opacity: 0.75; margin: 7px 0 0;">
                        The scheduled time must be at least<br>five minutes in the future.
                    </p>
                </fieldset>
            </form>
        </div>
    `);

    const result = await dialogs.open(activeDialogId);

    if (result.id !== 'submit') {
        return null;
    }

    const form = result.formData?.publishForm || {};
    const visibility = String(form.visibility || 'public') as PostVisibility;
    const scheduled = Boolean(form.scheduled);
    const localDateTime = String(form.scheduledAt || '').trim();

    if (!['public', 'unlisted', 'private', 'direct'].includes(visibility)) {
        throw new Error('The selected visibility value is invalid.');
    }

    if (!scheduled) {
        return { visibility };
    }

    if (!localDateTime) {
        throw new Error('Choose a date and time for the scheduled post.');
    }

    const localDate = new Date(localDateTime);

    if (Number.isNaN(localDate.getTime())) {
        throw new Error('The scheduled date and time are invalid.');
    }

    const minimumTime = Date.now() + 5 * 60 * 1000;

    if (localDate.getTime() < minimumTime) {
        throw new Error('The scheduled time must be at least five minutes from now.');
    }

    return {
        visibility,
        scheduledAt: localDate.toISOString(),
    };
}
