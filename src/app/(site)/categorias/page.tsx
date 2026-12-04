import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/public";
import { SolutionTile, ContactBand } from "@/features/site/MasterVisual";
import styles from "@/features/site/Master.module.css";
export const metadata:Metadata={title:"Soluciones en madera",description:"Explora materiales, estructuras y soluciones en madera."};
export default async function CategoriesPage(){const categories=(await getCatalog()).listCategories();return <div className={styles.shell}><nav className={styles.crumb}><Link href="/">Inicio</Link><span>/</span><span>Soluciones</span></nav><section className={styles.section}><div className={styles.titleRow}><div><span className={styles.kicker}>WOOD ORIGEN</span><h1>Soluciones en madera</h1><p>Elige una categoría para descubrir materiales y sistemas.</p></div><Link href="/productos" className={styles.secondary}>Todos los productos →</Link></div><div className={styles.tiles}>{categories.map(c=><SolutionTile key={c.id} category={c}/>)}</div><ContactBand/></section></div>}
