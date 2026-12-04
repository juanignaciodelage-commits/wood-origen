import { redirect } from "next/navigation";
import { getCatalog, orNotFound } from "@/lib/public";
export default async function TarimasPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}){
 const catalog=await getCatalog(); const {item}=orNotFound(()=>catalog.getCategory("cat_tarimas")); const sp=new URLSearchParams(); for(const [k,v] of Object.entries(await searchParams)){if(v!==undefined) for(const x of Array.isArray(v)?v:[v]) sp.append(k,x);} const qs=sp.toString(); redirect(`/categorias/${item.slug}${qs?`?${qs}`:""}`);
}
