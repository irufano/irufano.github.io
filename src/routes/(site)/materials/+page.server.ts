import type { PageServerLoad } from './$types';
import { getAllMaterials, getMaterialCategories } from '#lib/server/materials.ts';

export const load: PageServerLoad = () => {
	return { materials: getAllMaterials(), categories: getMaterialCategories() };
};
