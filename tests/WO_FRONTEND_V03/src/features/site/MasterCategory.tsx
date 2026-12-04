import Link from "next/link";
import type { PublicCategory, PublicFamily, ProductListResult } from "@/core/application/public/dto";
import { ProductListing } from "./ProductListing";
import { MasterVisual, categoryAsset, ContactBand } from "./MasterVisual";
import styles from "./Master.module.css";
import studio from "./TimberStudio.module.css";
import {TimberCompare,TimberSystem} from "./TimberStudio";
import {getCatalog} from "@/lib/public";
export async function MasterCategory({category,families,selected,result,search,q,basePath}:{category:PublicCategory;families:PublicFamily[];selected?:PublicFamily;result:ProductListResult;search:Record<string,string|string[]|undefined>;q:string;basePath:string}){
 const timber=["cat_tarimas","cat_revestimientos"].includes(category.id);
 const catalog=timber?await getCatalog():null;
 const comparison=catalog?catalog.listProducts({category:category.id,pageSize:48}).items.map(p=>catalog.getProduct(p.id).item):[];
 const unique=[...new Map(families.map(f=>[f.id,f])).values()];const root=`/categorias/${category.slug}`;
 return <div className={styles.shell}><nav className={styles.crumb} aria-label="Ruta"><Link href="/">Inicio</Link><span>/</span><Link href="/categorias">Soluciones</Link><span>/</span>{selected?<><Link href={root}>{category.name}</Link><span>/</span><span>{selected.name}</span></>:<span>{category.name}</span>}</nav>
 <div className={`${styles.hero} ${styles.catalogHero}`}><div className={styles.heroCopy}><span className={styles.kicker}>Soluciones en madera</span><h1>{selected?.name ?? category.name}</h1><p>{selected?.description || category.description}</p><div className={styles.actions}><Link href="#catalogo" className={styles.primary}>Explorar catálogo ↓</Link><Link href="/contacto" className={styles.secondary}>Asesoramiento</Link></div></div><div className={styles.heroMedia}><MasterVisual image={selected?.image ?? category.image} concept={categoryAsset(category)} label={category.name} priority/></div></div>
 {timber&&<div className={studio.quick}><Link href="#catalogo">Explorar materiales ↓</Link><Link href="#comparador">Comparar materiales ↓</Link></div>}<section className={styles.section} id="catalogo"><div className={styles.titleRow}><div><h2>{category.name}: explora los materiales y opciones</h2><p>Selecciona una familia para acotar la búsqueda. Los filtros se basan en los atributos publicados.</p></div></div>
 {unique.length>0&&(timber?<nav className={studio.familyCards} aria-label="Familias de productos"><Link href={root} className={studio.familyCard} aria-current={!selected?"page":undefined}><div className={studio.familyIcon} aria-hidden>▤</div><strong>Todos los materiales</strong><span>Explora y compara todas las familias.</span><small>Ver catálogo →</small></Link>{unique.map(f=><Link href={`${root}/${f.slug}`} key={f.id} className={studio.familyCard} aria-current={selected?.id===f.id?"page":undefined}>{f.image?<div className={studio.familyPic}><MasterVisual image={f.image} label={f.name}/></div>:<div className={studio.familyIcon} aria-hidden>▥</div>}<strong>{f.name}</strong><span>{f.description||"Explora los materiales de esta familia."}</span><small>Ver materiales →</small></Link>)}</nav>:<nav className={styles.families} aria-label="Familias de productos"><Link href={root} className={styles.family} aria-current={!selected?"page":undefined}>Todos</Link>{unique.map(f=><Link href={`${root}/${f.slug}`} key={f.id} className={styles.family} aria-current={selected?.id===f.id?"page":undefined}>{f.name}</Link>)}</nav>)}
 <ProductListing result={result} basePath={basePath} search={search} q={q}/>{timber&&<><TimberCompare products={comparison}/><TimberSystem wall={category.id==="cat_revestimientos"}/></>}<ContactBand/></section></div>;
}
