import Link from 'next/link';
import type {PublicCategory,PublicFamily,ProductListResult} from '@/core/application/public/dto';
import {getCatalog,orNotFound} from '@/lib/public';
import {parseProductQuery} from '@/lib/product-query';
import {ProductListing} from './ProductListing';
import {MaterialWorkshop,FenceWorkshop} from './WoodWorkshop';
import s from './WoodStudios.module.css';
export type StudioProps={category:PublicCategory;families:PublicFamily[];selected?:PublicFamily;result:ProductListResult;search:Record<string,string|string[]|undefined>;q:string;basePath:string};
export const STUDIO_IDS=['cat_tarimas','cat_revestimientos','cat_vallas','cat_celosias'];
const copy:Record<string,{title:string;tag:string;intro:string;photo:string;points:string[]}>= {
 cat_tarimas:{title:'La madera bajo tus pies.',tag:'01 / ESTUDIO DE TARIMAS',intro:'Elegí la superficie de tu terraza, jardín o piscina. Explorá materiales, compará acabados y prepará tu proyecto.',photo:'deck',points:['Terrazas y jardines','Entornos de piscina','Renovación de tarimas']},
 cat_revestimientos:{title:'Una piel natural para tu espacio.',tag:'02 / ESTUDIO DE REVESTIMIENTOS',intro:'Explorá fachadas, paredes y perfiles de madera. Definí la orientación, el carácter y la superficie que querés revestir.',photo:'cladding',points:['Fachadas exteriores','Paredes y volúmenes','Renovación de revestimientos']},
 cat_vallas:{title:'Privacidad con carácter.',tag:'03 / VALLAS Y CERRAMIENTOS',intro:'Diseñá los límites de tu jardín o terraza. Elegí la orientación de las lamas, el grado de apertura y las dimensiones.',photo:'fence',points:['Delimitación de jardín','Privacidad en terrazas','Cerramientos a medida']},
 cat_celosias:{title:'Luz, sombra y privacidad.',tag:'04 / ESTUDIO DE CELOSÍAS',intro:'Configurá un panel de listones o retícula y explorá cómo cambia su apertura, altura y acabado.',photo:'lattice',points:['Separación de ambientes','Sombras y filtros visuales','Paneles decorativos']},
};
export async function WoodStudioCategory(p:StudioProps){
 const c=copy[p.category.id];const fence=p.category.id==='cat_vallas'||p.category.id==='cat_celosias'; const wall=p.category.id==='cat_revestimientos';
 const catalog=await getCatalog();const products=p.result.items.map(item=>catalog.getProduct(item.id).item); const root=`/categorias/${p.category.slug}`;
 return <div className={s.shell}><nav className={s.crumb}><Link href="/">Inicio</Link> / <Link href="/categorias">Soluciones</Link> / {p.category.name}</nav>
 <header className={s.hero}><div className={s.heroText}><span className={s.eyebrow}>{c.tag}</span><h1>{c.title}</h1><p>{c.intro}</p><div className={s.actions}><a className={s.primary} href="#estudio">{fence?'Diseñá tu cerramiento':'Explorá los materiales'} ↓</a><Link className={s.outline} href="/contacto">Asesoramiento</Link></div></div><figure className={s.heroPic}><img src={`/images/wo-studios/${c.photo}.webp`} alt={`Inspiración conceptual de ${p.category.name.toLowerCase()}`}/><figcaption>Inspiración conceptual · no es una obra realizada</figcaption></figure></header>
 <div className={s.benefits}>{c.points.map((x,i)=><div key={x}><span>0{i+1}</span><strong>{x}</strong></div>)}</div>
 <section className={s.section} id="estudio"><div className={s.heading}><span className={s.eyebrow}>WOOD ORIGEN / PERSONALIZACIÓN</span><h2>{fence?'Diseñá tu solución':wall?'Biblioteca de fachadas y paredes':'Materiales para tu terraza'}</h2><p>{fence?'Explorá proporciones y acabados antes de solicitar un presupuesto.':'Elegí entre los materiales publicados; compará sus características y prepará tu consulta.'}</p></div>
 {fence?<FenceWorkshop lattice={p.category.id==='cat_celosias'} products={products}/>:<><nav className={s.families} aria-label="Familias"><Link aria-current={!p.selected?'page':undefined} href={root}><strong>Todas las familias</strong><small>Ver materiales</small></Link>{p.families.map(f=><Link aria-current={p.selected?.id===f.id?'page':undefined} key={f.id} href={`${root}/${f.slug}`}><strong>{f.name}</strong><small>{f.description||'Explorar familia'}</small></Link>)}</nav><MaterialWorkshop key={`${p.basePath}:${products.map(x=>x.id).join(',')}`} products={products} wall={wall}/></>}
 <details className={s.catalog} open={Object.keys(p.search).length>0}><summary>Catálogo publicado · filtros, orden y páginas ({p.result.meta.total})</summary><ProductListing result={p.result} basePath={p.basePath} search={p.search} q={p.q}/></details></section>
 <section className={s.system}><div><span className={s.eyebrow}>CONOCIMIENTO CONSTRUCTIVO</span><h2>No es solo madera.<br/>Es un sistema completo.</h2><p>Estudiamos el soporte, los encuentros, la exposición y las condiciones de montaje antes de confirmar cantidades o soluciones.</p></div><div className={s.systemGrid}>{(fence?['Postes y apoyos','Paneles y listones','Anclajes y fijaciones','Protección y remates']:wall?['Subestructura','Ventilación y encuentros','Fijaciones compatibles','Remates y protección']:['Rastreles y apoyos','Fijaciones y clips','Ventilación y drenaje','Tratamiento y remates']).map((x,i)=><div key={x}><span>0{i+1}</span><strong>{x}</strong><small>A definir según el sistema seleccionado.</small></div>)}</div></section>
 <section className={s.cta}><div><h2>De la idea al proyecto.</h2><p>Contanos qué necesitás. Te asesoramos sobre materiales, medidas y montaje.</p></div><Link href="/contacto">Hablar de mi proyecto →</Link></section></div>;
}
export async function DirectWoodStudio({id,search}:{id:string;search:Record<string,string|string[]|undefined>}){
 const catalog=await getCatalog();const category=orNotFound(()=>catalog.getCategory(id)).item; const query=parseProductQuery(search);const result=catalog.listProducts({...query,category:category.id});
 return <WoodStudioCategory category={category} families={catalog.listFamiliesByCategory(category.id)} result={result} search={search} q={query.q??''} basePath={`/categorias/${category.slug}`}/>;
}
