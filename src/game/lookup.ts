import { CAREERS, type Career, type Country } from "@/data/content";
import { ALL_COUNTRIES } from "@/data/geo/geo";

export const countryOf = (code: string): Country => ALL_COUNTRIES.find(c => c.code === code) ?? ALL_COUNTRIES[0]!;
export const careerOf = (id: string): Career | undefined => CAREERS.find(c => c.id === id);
