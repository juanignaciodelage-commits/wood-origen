# Contrato de API v1

Errores estables en todas las rutas: `{ "error": { "code", "message", "details?" } }`.
Códigos: `validation_error` 422 · `not_found` 404 · `gone` 410 · `conflict` 409 · `revision_conflict` 409 · `unauthorized` 401 · `forbidden` 403 · `rate_limited` 429 · `unsupported_media` 415 · `payload_too_large` 413 · `internal_error` 500.

Dinero: decimales como **string** (`"39.50"`), moneda `EUR`. Precio: `{ kind: exact|from|range|on_request, amount, maximumAmount, currency, unit, taxIncluded, taxRate, validFrom, validUntil, conditions, indicative }`. `on_request` nunca se muestra como 0.

## Pública (`/api/v1/public`, solo lectura de lo publicado; `Cache-Control: s-maxage=60`)

| Método | Ruta | Notas |
|---|---|---|
| GET | `/company`, `/service-areas`, `/navigation` | |
| GET | `/pages/:slug` | |
| GET | `/categories`, `/categories/:slug` | |
| GET | `/products` | `category, q, sort=relevance\|name\|price_asc\|price_desc, page, pageSize(≤48), attr.<Etiqueta>=valor` → `{ data, meta:{total,page,pageSize,totalPages,sort}, facets }`. Los facets salen de atributos de variantes **publicadas**. |
| GET | `/products/:idOrSlug` | Acepta ID, slug vigente o slug anterior (`meta.matchedBy`, `meta.canonicalSlug`). Retirado → 410. |
| GET | `/services`, `/services/:slug` | |
| GET | `/projects`, `/projects/:slug` | |
| GET | `/faqs` | `?featured=true` |
| GET | `/configurators/:slug` | Definición del estimador de un servicio |
| POST | `/configurations/estimate` | `{ serviceId, quantity }` → estimación **calculada en backend** (`amount`, `requiresQuote`, `appliedMinimum`, `summary`, `priceVersion`) |
| POST | `/quote-requests` · `/sample-requests` · `/contact-requests` | Ver abajo → `201 { data:{ reference, status, duplicate } }` |

Solicitud (el navegador **no** envía precios ni totales):

```json
{
  "contact": { "name": "Ana", "email": "ana@example.com", "phone": "" },
  "message": "…", "productId": null, "variantId": null, "serviceId": "srv_restauracion",
  "quantity": { "value": 25, "unit": "m2" }, "measures": [], "sourcePage": "/servicios/…",
  "desiredDate": null, "privacyAccepted": true, "idempotencyKey": "uuid", "website": ""
}
```

Reglas: IDs validados contra la publicación vigente; `sample` exige producto+variante; reintento con la misma `idempotencyKey` devuelve la misma referencia (`duplicate:true`); `website` es un honeypot; 5 envíos / 10 min por cliente.

## Admin (`/api/v1/admin`, cookie `wo_admin` httpOnly; mutaciones con comprobación de Origin)

| Método | Ruta | Notas |
|---|---|---|
| POST / GET / DELETE | `/session` | Login `{email,password}` / quién soy / logout |
| GET / POST | `/content/:collection` | Listado / crear borrador `{ data }`. Colecciones: `products, categories, services, projects, faqs, pages, company` |
| GET / PUT | `/content/:collection/:id` | PUT: `{ expectedRevision, data }` → 409 `revision_conflict` si está desfasado |
| POST | `/content/:collection/:id/:action` | `validate`, `publish {expectedRevision}`, `unpublish`, `archive`, `restore` |
| GET / POST | `/media` | POST multipart `file`, `alt` (≤5 MB; JPG/PNG/WebP/AVIF validados por firma) |
| PATCH / DELETE | `/media/:id` | alt / borrar (bloqueado si está en uso) |
| GET | `/requests`, `/requests/:id` · PATCH `/requests/:id` | filtros `status`, `type`; `{ status?, internalNotes? }` |
| GET | `/dashboard`, `/meta` | resumen / opciones de relaciones |

Imágenes públicas: `GET /media/:id` (inmutables, `nosniff`).

## Sin implementar todavía

`POST /configurations` (SavedConfiguration), webhooks de invalidación, previsualización de borradores, importaciones y `SupplierOffer`. Ver README.
