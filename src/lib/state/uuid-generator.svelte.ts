import type { IdKind } from '$lib/utils/uuid';

export const uuidGeneratorState = $state({
	kind: 'v4' as IdKind,
	count: 5,
	uppercase: false,
	hyphens: true,
	ids: [] as string[],
	inspected: ''
});
