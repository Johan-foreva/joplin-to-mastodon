export type PostVisibility = 'public' | 'unlisted' | 'private' | 'direct';

export interface PublishStatusOptions {
    serverUrl: string;
    accessToken: string;
    status: string;
    visibility: PostVisibility;
    scheduledAt?: string;
}

export interface PublishStatusResult {
    id?: string;
    url?: string;
    scheduled_at?: string;
}

function normalizeServerUrl(input: string): string {
    let url: URL;

    try {
        url = new URL(input.trim());
    } catch {
        throw new Error('The Mastodon server URL is not valid.');
    }

    if (url.protocol !== 'https:' && url.protocol !== 'http:') {
        throw new Error('The server URL must use HTTP or HTTPS.');
    }

    if (url.username || url.password || url.search || url.hash ||
        (url.pathname !== '/' && url.pathname !== '')) {
        throw new Error('Enter the server origin only, without a path, query, or credentials.');
    }

    return url.origin;
}

export async function publishStatus(
    options: PublishStatusOptions,
): Promise<PublishStatusResult> {
    const server = normalizeServerUrl(options.serverUrl);
    const form = new URLSearchParams();

    // Preserve the note body exactly. Glitch-Soc handles Markdown parsing.
    form.set('status', options.status);
    form.set('visibility', options.visibility);
    form.set('content_type', 'text/markdown');

    if (options.scheduledAt) {
        form.set('scheduled_at', options.scheduledAt);
    }

    const response = await fetch(`${server}/api/v1/statuses`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${options.accessToken}`,
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            Accept: 'application/json',
        },
        body: form.toString(),
    });

    const responseText = await response.text();
    let responseData: any = {};

    if (responseText) {
        try {
            responseData = JSON.parse(responseText);
        } catch {
            responseData = { error: responseText };
        }
    }

    if (!response.ok) {
        const detail = responseData?.error || responseData?.message ||
            `HTTP ${response.status} ${response.statusText}`;
        throw new Error(String(detail));
    }

    return responseData as PublishStatusResult;
}
