import type { Metadata } from "next";
import Link from "next/link";
import { getCatalog } from "@/lib/public";
import { SolutionTile, ContactBand } from "@/features/site/MasterVisual";
import { getCommercialLaunchSections } from "@/features/site/commercial-launch";
import styles from "@/features/site/Master.module.css";
export const metadata:Metadata={title:"Soluciones en madera",description:"Explora materiales, estructuras y soluciones en madera."};
export default async function CategoriesPage(){const categories=(await getCatalog()).listCategories();const sections=getCommercialLaunchSections(categories);return <div className={styles.shell}><nav className={styles.crumb}><Link href="/">Inicio</Link><span>/</span><span>Soluciones</span></nav><section className={styles.section}><div className={styles.titleRow}><div><span className={styles.kicker}>WOOD ORIGEN</span><h1>Soluciones en madera</h1><p>Elige una sección para descubrir materiales publicados o preparar tu proyecto.</p></div><Link href="/mantenimiento" className={styles.secondary}>Mantenimiento →</Link></div><div className={styles.tiles}>{sections.map(section=><SolutionTile key={section.key} category={section.category} title={section.title} description={section.description} href={section.href}/>)}</div><ContactBand/></section></div>}
