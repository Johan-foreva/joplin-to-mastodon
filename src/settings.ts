import joplin from 'api';
import { SettingItemType } from 'api/types';

export const SETTING_SERVER = 'mastodonServer';
export const SETTING_TOKEN = 'mastodonAccessToken';

export async function registerSettings(): Promise<void> {
    await joplin.settings.registerSection('mastodonSettings', {
        label: 'Mastodon',
        iconName: 'fas fa-share-alt',
    });

    await joplin.settings.registerSettings({
        [SETTING_SERVER]: {
            value: '',
            type: SettingItemType.String,
            section: 'mastodonSettings',
            public: true,
            label: 'Server URL',
            description: 'For example: https://infosec.space',
        },
        [SETTING_TOKEN]: {
            value: '',
            type: SettingItemType.String,
            section: 'mastodonSettings',
            public: true,
            secure: true,
            label: 'Application access token',
            description: 'Create an application token with the write:statuses scope.',
        },
    });
}
