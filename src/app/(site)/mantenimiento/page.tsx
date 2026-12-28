import Link from "next/link";
import {MasterVisual} from "@/features/site/MasterVisual";
import {RequestForm} from "@/features/site/RequestForm";
import styles from "@/features/site/Master.module.css";
export default async function MantenimientoPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
 const search=await searchParams;
 const element=typeof search.elemento==="string"?search.elemento:"";
 const prefix=element==="tarima"?"Elemento: Tarima exterior\nCuéntame qué problema se ha observado; no hace falta confirmar el diagnóstico.":"";
 return <div className={styles.shell}>
  <nav className={styles.crumb}><Link href="/">Inicio</Link><span>/</span><span>Mantenimiento</span></nav>
  <div className={styles.hero}>
   <div className={styles.heroCopy}><span className={styles.kicker}>Barcelona y el Maresme</span><h1>Mantenimiento y restauración</h1><p>Reparamos, restauramos y protegemos la madera exterior. Valoramos cada caso para recuperar o renovar lo que ya tienes.</p><Link href="#valoracion" className={styles.primary}>Consultar mi caso</Link></div>
   <div className={styles.heroMedia}><MasterVisual concept="restore" label="Restauración de una tarima exterior" priority/></div>
  </div>
  <section className={styles.section}>
   <div className={styles.titleRow}><h2>¿Qué necesita tu madera?</h2></div>
   <div className={styles.tiles}>{[
    ["Restauración","Limpieza, lijado y tratamiento protector.","restore"],
    ["Reparación puntual","Tablas sueltas, piezas deterioradas y ajustes.",null],
    ["Sustitución","Renovación parcial o completa de tarimas y revestimientos.","replace"],
    ["Vallas y cerramientos","Reparación y sustitución de elementos dañados.",null],
   ].map(([a,b,c])=><a href="#valoracion" key={a} className={styles.tile}><div className={styles.tileMedia}><MasterVisual concept={c} label={a!}/></div><div className={styles.tileBody}><h3>{a}</h3><p>{b}</p><span className={styles.tileLink}>Consultar mi caso →</span></div></a>)}</div>
  </section>
  <section id="valoracion" className={styles.section}>
   <div className={styles.hero}><div className={styles.heroCopy}><h2>Cuéntanos qué necesitas</h2><p>Describe el estado actual, las medidas aproximadas y la ubicación. Puedes empezar sin saber el diagnóstico.</p></div><div className={styles.heroCopy}><RequestForm type="contact" submitLabel="Solicitar valoración" messagePrefix={prefix} messagePlaceholder="¿Qué ves en la madera?"/></div></div>
  </section>
 </div>;
}
