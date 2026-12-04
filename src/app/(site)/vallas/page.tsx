import { DirectWoodStudio } from "@/features/site/WoodStudios";
export const metadata = { title: "Vallas y cerramientos | Wood Origen", alternates: { canonical: "/categorias/vallas-y-cerramientos" } };
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){return <DirectWoodStudio id="cat_vallas" search={await searchParams}/>;}
