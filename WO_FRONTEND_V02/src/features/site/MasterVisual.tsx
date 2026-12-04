import Image from "next/image";
import Link from "next/link";
import type { PublicCategory, PublicImage } from "@/core/application/public/dto";
import styles from "./Master.module.css";
const ASSETS: Record<string,string> = {tarimas:"deck",revestimientos:"cladding",pergolas:"pergola",vallas:"valla",celosias:"celosia"};
export function categoryAsset(category: PublicCategory) { return ASSETS[category.slug] ?? ASSETS[category.id.replace(/^cat_/, "")] ?? null; }
export function MasterVisual({ image, concept, label, priority = false }: {image?: PublicImage | null; concept?: string | null; label:string; priority?:boolean}) {
  if (image) return <Image src={image.url} alt={image.alt || label} fill unoptimized priority={priority} sizes="(max-width:700px) 100vw, 50vw" />;
  if (concept) return <><Image src={`/images/wo-master/${concept}.webp`} alt={`Imagen conceptual: ${label}`} fill unoptimized priority={priority} sizes="(max-width:700px) 100vw, 50vw" /><span className={styles.caption}>Imagen conceptual</span></>;
  return <div className={styles.empty}>Imagen pendiente de incorporar</div>;
}
export function SolutionTile({category}: {category:PublicCategory}) {
  return <Link className={styles.tile} href={`/categorias/${category.slug}`}><div className={styles.tileMedia}><MasterVisual image={category.image} concept={categoryAsset(category)} label={category.name}/></div><div className={styles.tileBody}><h3>{category.name}</h3><p>{category.description}</p><span className={styles.tileLink}>Explorar solución →</span></div></Link>;
}
export function ContactBand({title="¿Necesitas ayuda para elegir?",text="Cuéntanos qué quieres construir y te orientamos sobre materiales, medidas e instalación."}:{title?:string;text?:string}) {return <div className={styles.band}><div><h2>{title}</h2><p>{text}</p></div><Link className={styles.primary} href="/contacto">Solicitar presupuesto →</Link></div>;}
