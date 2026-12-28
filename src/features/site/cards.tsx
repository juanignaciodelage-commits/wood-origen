import type {
  PublicCategory,
  PublicProductSummary,
  PublicProjectRef,
  PublicServiceRef,
} from "@/core/application/public/dto";
import { Badge, Card, Icon, Media } from "@/ui/primitives";
import { PriceTag } from "./PriceTag";
import { publicImageAlt } from "./public-image-alt";
import styles from "./cards.module.css";

export function ProductCard({ product, returnTo }: { product: PublicProductSummary; returnTo?: string }) {
  const href = returnTo
    ? `/productos/${product.slug}?returnTo=${encodeURIComponent(returnTo)}`
    : `/productos/${product.slug}`;
  return (
    <Card href={href} className={styles.productCard} mediaRatio="4 / 3">
      <Card.Media>
        {product.image ? <Media image={{ ...product.image, alt: publicImageAlt(product.image.alt, product.name) }} label={product.name} /> : <div className={styles.missing}>Material disponible<br/><small>Consultar formatos y acabado</small></div>}
      </Card.Media>
      <Card.Body>
        {product.category?.name && <span className={styles.familyName}>{product.category.name}</span>}
        <div className={styles.titleRow}>
          <Card.Title>{product.name}</Card.Title>
          {product.badge ? <Badge tone="brand">{product.badge}</Badge> : null}
        </div>
        <Card.Text>{product.tagline}</Card.Text>
      </Card.Body>
      <Card.Footer>
        <PriceTag price={product.price} />
        <span className={styles.cta}>
          Ver material <Icon name="arrow" size={16} />
        </span>
      </Card.Footer>
    </Card>
  );
}

export function CategoryCard({ category }: { category: PublicCategory }) {
  return (
    <Card href={`/categorias/${category.slug}`} className={styles.categoryCard} mediaRatio="4 / 3">
      <Card.Media>
        <Media image={category.image} label={category.name} />
      </Card.Media>
      <Card.Body>
        <Card.Title>{category.name}</Card.Title>
        <Card.Text>{category.description}</Card.Text>
      </Card.Body>
      <Card.Footer>
        <span className={styles.cta}>
          {category.productCount} {category.productCount === 1 ? "producto" : "productos"} <Icon name="arrow" size={16} />
        </span>
      </Card.Footer>
    </Card>
  );
}

export function ServiceCard({ service }: { service: PublicServiceRef }) {
  return (
    <Card href={`/servicios/${service.slug}`}>
      <Card.Media>
        <Media image={service.image} label={service.name} />
      </Card.Media>
      <Card.Body>
        <Card.Title>{service.name}</Card.Title>
        <Card.Text>{service.summary}</Card.Text>
      </Card.Body>
      <Card.Footer>
        <PriceTag price={service.price} />
        <span className={styles.cta}>
          Ver servicio <Icon name="arrow" size={16} />
        </span>
      </Card.Footer>
    </Card>
  );
}

export function ProjectCard({ project }: { project: PublicProjectRef }) {
  return (
    <Card href={`/proyectos/${project.slug}`}>
      <Card.Media>
        <Media image={project.image} label={project.name} />
      </Card.Media>
      <Card.Body>
        {project.conceptual ? <Badge tone="outline">Proyecto conceptual</Badge> : null}
        <Card.Title>{project.name}</Card.Title>
        <Card.Text>{project.summary}</Card.Text>
      </Card.Body>
    </Card>
  );
}
