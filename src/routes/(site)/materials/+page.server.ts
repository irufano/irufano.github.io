import type { PageServerLoad } from './$types';
import { getAllMaterials, getMaterialCategories } from '$lib/server/materials';

export const load: PageServerLoad = () => {
	return { materials: getAllMaterials(), categories: getMaterialCategories() };
};
