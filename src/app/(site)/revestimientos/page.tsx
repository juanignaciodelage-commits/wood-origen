import { DirectWoodStudio } from "@/features/site/WoodStudios";
export const metadata = { title: "Revestimientos | Wood Origen", alternates: { canonical: "/categorias/revestimientos" } };
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){return <DirectWoodStudio id="cat_revestimientos" search={await searchParams}/>;}
