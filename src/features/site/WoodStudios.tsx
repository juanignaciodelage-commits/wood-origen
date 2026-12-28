import Link from 'next/link';
import type {PublicCategory,PublicFamily,ProductListResult} from '@/core/application/public/dto';
import {getCatalog,orNotFound} from '@/lib/public';
import {parseProductQuery} from '@/lib/product-query';
import {ProductListing} from './ProductListing';
import {MaterialWorkshop,FenceWorkshop} from './WoodWorkshop';
import {publicImageAlt} from './public-image-alt';
import s from './WoodStudios.module.css';
export type StudioProps={category:PublicCategory;families:PublicFamily[];selected?:PublicFamily;result:ProductListResult;search:Record<string,string|string[]|undefined>;q:string;basePath:string};
export const STUDIO_IDS=['cat_tarimas','cat_revestimientos','cat_vallas','cat_celosias'];
const copy:Record<string,{title:string;tag:string;intro:string;photo:string;points:string[]}>= {
 cat_tarimas:{title:'¿Dónde vas a pisar?',tag:'01 / TARIMAS EXTERIORES',intro:'Elige para terraza, piscina o renovación. Compara materiales, acabados y formas de apoyo antes de preparar tu consulta.',photo:'deck',points:['Terrazas y jardines','Entornos de piscina','Renovación de tarimas']},
 cat_revestimientos:{title:'¿Qué superficie quieres revestir?',tag:'02 / REVESTIMIENTOS EXTERIORES',intro:'Fachada, pared o techo exterior. Compara especies, perfiles y aplicaciones y consulta la solución adecuada.',photo:'cladding',points:['Fachadas exteriores','Paredes y volúmenes','Renovación de revestimientos']},
 cat_vallas:{title:'¿Cuánto quieres que se vea?',tag:'03 / VALLAS Y CERRAMIENTOS',intro:'Compara lamas horizontales, verticales y pantallas continuas. Una puerta puede integrar la consulta sin asumir compatibilidades.',photo:'fence',points:['Delimitación de jardín','Privacidad en terrazas','Cerramientos a medida']},
 cat_celosias:{title:'Luz, sombra y privacidad.',tag:'04 / CELOSÍAS',intro:'Compara apertura, orientación y acabado para separar o filtrar espacios exteriores.',photo:'lattice',points:['Separación de ambientes','Sombras y filtros visuales','Paneles decorativos']},
};
export async function WoodStudioCategory(p:StudioProps){
 const c=copy[p.category.id];const fence=p.category.id==='cat_vallas'||p.category.id==='cat_celosias'; const wall=p.category.id==='cat_revestimientos';const decking=p.category.id==='cat_tarimas';
 const catalog=await getCatalog();const products=p.result.items.map(item=>{const product=catalog.getProduct(item.id).item;return {...product,gallery:product.gallery.map(image=>({...image,alt:publicImageAlt(image.alt,product.name)}))};}); const root=`/categorias/${p.category.slug}`;const heroProduct=decking?products.find(product=>product.image):undefined;
 const claddingSystems=[
  {title:'Revestimientos verticales',image:'/images/v8/realismo/revestimientos/WO-ED-04-09.webp',text:'Lamas verticales para entradas y fachadas.'},
  {title:'Revestimientos horizontales',image:'/images/v8/realismo/revestimientos/WO-ED-04-07.webp',text:'Superficies continuas y encuentros horizontales.'},
  {title:'Listones decorativos',image:'/images/v8/realismo/revestimientos/WO-ED-04-08.webp',text:'Ritmo y profundidad con perfiles decorativos.'},
  {title:'Fachadas ventiladas',image:'/images/v8/realismo/revestimientos/WO-ED-04-11.webp',text:'Volúmenes exteriores con lectura natural.'},
  {title:'Maderas termotratadas',image:'/images/v8/realismo/revestimientos/WO-ED-04-10.webp',text:'Tonos tostados y acabados con carácter.'},
  {title:'Revestimientos interiores',image:'/images/v8/realismo/revestimientos/WO-ED-04-12.webp',text:'Techos y paredes para espacios interiores.'},
 ];
 return <div className={s.shell}><nav className={s.crumb}><Link href="/">Inicio</Link> / <Link href="/categorias">Soluciones</Link> / {p.category.name}</nav>
 <header className={s.hero}><div className={s.heroText}><span className={s.eyebrow}>{c.tag}</span><h1>{c.title}</h1><p>{c.intro}</p><div className={s.actions}><a className={s.primary} href="#estudio">{fence?'Diseña tu cerramiento':'Explora los materiales'} ↓</a><Link className={s.outline} href="/contacto">Asesoramiento</Link></div></div><figure className={s.heroPic}>{decking?(heroProduct?.image?<><img src={heroProduct.image.url} alt={publicImageAlt(heroProduct.image.alt,heroProduct.name)}/><figcaption>Muestra de {heroProduct.name}</figcaption></>:<div className={s.emptyPicture}>Vista orientativa disponible próximamente</div>):<><img src={wall?'/images/v8/realismo/revestimientos/WO-ED-04-09.webp':`/images/wo-studios/${c.photo}.webp`} alt={`Visualización orientativa de ${p.category.name.toLowerCase()}`}/><figcaption>Visualización conceptual · no es una obra realizada</figcaption></>}</figure></header>
 {wall&&<section className={s.claddingGrid} aria-label="Sistemas de revestimiento">{claddingSystems.map((system,index)=><article key={system.title} className={`${s.claddingCard} ${index===0||index===3?s.claddingFeature:''}`}><img src={system.image} alt={`Visualización conceptual: ${system.title}`}/><div><span>Visualización conceptual</span><h2>{system.title}</h2><p>{system.text}</p></div></article>)}</section>}
 {fence&&<nav className={s.families} aria-label="Vallas y celosías"><Link href="/vallas" aria-current={p.category.id==='cat_vallas'?'page':undefined}>Vallas y cerramientos</Link><Link href="/celosias" aria-current={p.category.id==='cat_celosias'?'page':undefined}>Celosías</Link></nav>}
 <div className={s.benefits}>{c.points.map((x,i)=><div key={x}><span>0{i+1}</span><strong>{x}</strong></div>)}</div>
 <section className={s.section} id="estudio"><div className={s.heading}><span className={s.eyebrow}>WOOD ORIGEN / PERSONALIZACIÓN</span><h2>{fence?'Diseña tu solución':wall?'Biblioteca de fachadas y paredes':'Materiales para tu terraza'}</h2><p>{fence?'Explora proporciones y acabados antes de solicitar un presupuesto.':'Compara las características disponibles y prepara tu consulta.'}</p></div>
 {fence?<FenceWorkshop lattice={p.category.id==='cat_celosias'} products={products}/>:<><nav className={s.families} aria-label="Familias"><Link aria-current={!p.selected?'page':undefined} href={root}><strong>Todas las familias</strong></Link>{p.families.map(f=><Link aria-current={p.selected?.id===f.id?'page':undefined} key={f.id} href={`${root}/${f.slug}`}><strong>{f.name}</strong></Link>)}</nav><ProductListing result={p.result} basePath={p.basePath} search={p.search} q={p.q} showProducts={false} allowPriceSort={false}/><MaterialWorkshop key={`${p.basePath}:${products.map(x=>x.id).join(',')}`} products={products} wall={wall} serverFiltered/></>}
 {fence&&<details className={s.catalog}><summary>Opciones disponibles ({p.result.meta.total})</summary><ProductListing result={p.result} basePath={p.basePath} search={p.search} q={p.q} allowPriceSort={false}/></details>}</section>
 <section className={s.system}><div><span className={s.eyebrow}>CONOCIMIENTO CONSTRUCTIVO</span><h2>No es solo madera.<br/>Es un sistema completo.</h2><p>Estudiamos el soporte, los encuentros, la exposición y las condiciones de montaje antes de confirmar cantidades o soluciones.</p></div><div className={s.systemGrid}>{(fence?['Postes y apoyos','Paneles y listones','Anclajes y fijaciones','Protección y remates']:wall?['Subestructura','Ventilación y encuentros','Fijaciones compatibles','Remates y protección']:['Rastreles y apoyos','Fijaciones y clips','Ventilación y drenaje','Tratamiento y remates']).map((x,i)=><div key={x}><span>0{i+1}</span><strong>{x}</strong><small>A definir según el sistema seleccionado.</small></div>)}</div></section>
 <section className={s.cta}><div><h2>De la idea al proyecto.</h2><p>Cuéntanos qué necesitas. Te asesoramos sobre materiales, medidas y montaje.</p></div><Link href="/contacto">Hablar de mi proyecto →</Link></section></div>;
}
export async function DirectWoodStudio({id,search}:{id:string;search:Record<string,string|string[]|undefined>}){
 const catalog=await getCatalog();const category=orNotFound(()=>catalog.getCategory(id)).item; const query=parseProductQuery(search);const result=catalog.listProducts({...query,category:category.id});
 return <WoodStudioCategory category={category} families={catalog.listFamiliesByCategory(category.id)} result={result} search={search} q={query.q??''} basePath={`/categorias/${category.slug}`}/>;
}
