import { DirectWoodStudio } from "@/features/site/WoodStudios";
export const metadata = { title: "Celosías | Wood Origen", alternates: { canonical: "/categorias/celosias" } };
export default async function Page({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){return <DirectWoodStudio id="cat_celosias" search={await searchParams}/>;}
