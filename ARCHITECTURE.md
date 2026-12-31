# Musa Online · arquitectura

Las decisiones D36 a D40 y la spec están en Musa: `docs/musa-v2/04-decisiones.md` y `docs/musa-v2/18-tienda.md`.

## Qué NO es

- No vende de verdad: el pago es simulado.
- No decide precios, unidades ni pedidos: eso es de Musa.
- No tiene cuentas. La bolsa y los favoritos viven en el navegador.
- No llega al panel de Musa: solo conoce `/api/shop`.

## De dónde sale cada cosa

| Dato | Dónde vive |
|---|---|
| Nombre, categoría, precio y unidades | Musa, `GET /api/shop/products` |
| Artista, técnica, medidas y tipo | `core/catalog/pieces.ts`, por código de producto |
| Foto | `assets/pieces/<código>.webp`; cuáles hay, en `core/catalog/photos.ts` (lo escribe `tools/photos.py`) |
| Compra y seguimiento | Musa, `POST /api/shop/orders` y `GET /api/shop/orders/{id}/{firma}` |
| Datos del comprador | Solo en el formulario. No se guardan en el navegador |
| Estado de un listado | La dirección: filtros, orden, búsqueda y cuántas se ven |

`core/catalog/assemble.ts` los une. Una pieza sin ficha, sin foto o de una categoría desconocida no se muestra.

## Carpetas

Las de Vestra: `core` (datos y estado), `shared` (componentes), `layouts` (cabecera y pie) y `features` (una por página). Los componentes conservan su nombre de Vestra, también `designer-card` y `brand-tiles`, que aquí enseñan artistas: así se pueden comparar.

Cada componente tiene su HTML en un `.html` junto a su `.ts` (D46 de Musa); `npm run templates` falla si alguno lo lleva dentro. En esto se separa de Vestra, que lo escribe dentro del `.ts`: para traer un componente de allí hay que sacar su HTML.

## Lo que cambia frente a Vestra, y por qué

| Cambio | Por qué |
|---|---|
| Mujer, Hombre y Niños → Arte, Ediciones y Hogar; diseñadores → artistas | Es una tienda de arte |
| Tallas y edades → técnica, medidas, tipo y unidades | Es lo que da confianza en una obra |
| Sin cuentas, rebajas, monedas ni gastos de envío | Se compra como invitado, y Musa solo cobra la suma de las piezas |
| Dos idiomas; el español, en la raíz | Cada texto pediría cinco traducciones |
| Sin servidor propio: son archivos | Los sirve el gateway de Musa, sin otro proceso |
| Sin boletín, redes, medios de pago ni enlaces vacíos | No existen; un enlace que no lleva a nada resta confianza |
| Una sola foto por pieza, sin detalles ampliados | Las fotos no tienen resolución para ampliarlas |

**Defectos de Vestra que no se copiaron:** dependencias con vulnerabilidades, el listado que se perdía al volver, el título igual en todas las fichas, el contraste del pie y el catálogo que fallaba en silencio.

## La compra

- **Reintentar es seguro.** `core/orders/purchase-attempt.ts` guarda una huella de la compra con su clave: repetir lo mismo, también después de recargar, devuelve el mismo pedido.
- **Se compra lo que se vio.** Se envía el total de la pantalla; si Musa tiene otro, no hay pedido y se enseña el nuevo.
- **Cada rechazo dice qué hacer:** un dato mal, la bolsa cambió o conviene reintentar (`problemOf`, en `core/orders/order.model.ts`).
- **La página del pedido pregunta cada 10 segundos** mientras puede avanzar y está a la vista.
- **El enlace es privado:** la página no lo revela a otros sitios (`referrer`), y quien lo tenga ve el pedido.

## Cómo se comprueba

| Qué | Dónde |
|---|---|
| Unir los datos, la bolsa, el listado, los precios y los favoritos | `npm test` |
| Contra Musa real: las 24 piezas, filtros, volver atrás, agotado, Musa caída, sin enlaces muertos, accesibilidad (axe) y celular. Y compras reales: de la pieza al pedido, doble clic, corte de red, pieza que se agota, precio que cambia y pedido ajeno | `npm run e2e` |

## Riesgos conocidos

| Riesgo | Estado |
|---|---|
| Las unidades pueden cambiar mientras se navega | Aceptado: la bolsa vuelve a preguntar, y Musa decide al comprar |
| La lista de piezas está en Musa y su ficha, aquí | Una pieza sin ficha no se ve; una prueba cuenta las 24 |
| Las herramientas de compilación tienen avisos de seguridad sin corrección | Abierto. No llegan a la tienda compilada |
