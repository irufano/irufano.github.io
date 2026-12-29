export type DiceCoinMode = 'dice' | 'coin';

export type DiceCoinThrow = {
	id: number;
	label: string;
	/** Faces of the thrown object; 2 for a coin. */
	sides: number;
	values: string[];
	summary: string;
};

export const diceCoinState = $state({
	mode: 'dice' as DiceCoinMode,
	sides: 6,
	diceCount: 2,
	coinCount: 1,
	history: [] as DiceCoinThrow[]
});
