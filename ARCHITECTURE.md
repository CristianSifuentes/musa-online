# Musa Online · arquitectura

Las decisiones D36 a D40 y la spec están en Musa: `docs/musa-v2/04-decisiones.md` y `docs/musa-v2/18-tienda.md`.

## Qué NO es

- No vende de verdad: el pago es simulado.
- No decide precios, unidades ni pedidos: eso es de Musa.
- No tiene cuentas. La bolsa, los favoritos y lo visto viven en el navegador, y sus pestañas los comparten.
- No llega al panel de Musa: solo conoce `/api/shop`.

## De dónde sale cada cosa

| Dato | Dónde vive |
|---|---|
| Nombre, categoría, precio y unidades | Musa, `GET /api/shop/products` |
| Artista, técnica, medidas y tipo | `core/data/pieces.ts`, por código de producto |
| Foto | `assets/pieces/<código>.webp`; cuáles hay, en `core/data/photos.ts` (lo escribe `tools/photos.py`) |
| Compra y seguimiento | Musa, `POST /api/shop/orders` y `GET /api/shop/orders/{id}/{firma}` |
| Datos del comprador | Solo en el formulario. No se guardan en el navegador |
| Estado de un listado | La dirección: filtros, orden, búsqueda y cuántas se ven |

`core/utils/assemble.ts` los une. Una pieza sin ficha, sin foto o de una categoría desconocida no se muestra.

## Carpetas

Arquitectura por funcionalidades (D47 a D49 de Musa), la misma de Musa Web.

| Carpeta | Contiene | Puede importar |
|---|---|---|
| `core` | Lo que existe una sola vez o usan varias: cabecera y pie (`layout`), bolsa, favoritos y catálogo (`services`), tipos (`models`), las fichas (`data`) y `utils` | `shared` |
| `shared` | Piezas que solo se ven (`components`, `pipes`) y funciones sin estado (`utils`) | Nada, salvo tipos de `core/models` |
| `features/<nombre>` | `pages`, `components`, `services`, `models` y sus rutas | `core`, `shared`. **Nunca otra funcionalidad** |

- **Lo que usa una sola funcionalidad vive en ella**: todo lo de comprar está en `features/checkout`. En cuanto lo necesita otra, sube a `core`.
- **Cada componente tiene su carpeta**, con su nombre y solo con lo suyo: `.ts`, `.html` y, si tiene, estilos (D50). Servicios, tipos y rutas van sueltos.
- **Una página se conecta a los servicios; un componente solo recibe y emite.** Quien enseña piezas atiende `(add)` y `(toggleSaved)`; `e2e/pieces.spec.ts` lo prueba desde cada página.
- `app.routes.ts` tiene una línea por dirección, y cada funcionalidad se carga al entrar en ella. El departamento va después de su listado y sus artistas, porque su dirección es el principio de las otras.

`npm run boundaries` lo comprueba, y también que cada componente tenga su HTML en un `.html` junto a su `.ts` (D46). En todo esto se separa de Vestra: para traer una página de allí hay que recolocarla.

Los componentes conservan su nombre de Vestra, también `designer-card` y `brand-tiles`, que aquí enseñan artistas.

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

- **Reintentar es seguro.** `features/checkout/services/purchase-attempt.ts` guarda una huella de la compra con su clave: repetir lo mismo, también después de recargar, devuelve el mismo pedido.
- **Se compra lo que se vio.** Se envía el total de la pantalla; si Musa tiene otro, no hay pedido y se enseña el nuevo.
- **El formulario es un Signal Form** (D53) con las reglas de `validateBuyer`. Lo que Musa rechaza no se le devuelve a Angular: bloquearía el siguiente envío hasta editar algo (D54, angular#67882).
- **Cada rechazo dice qué hacer:** un dato mal, la bolsa cambió o conviene reintentar (`problemOf`, en `features/checkout/models/purchase.model.ts`).
- **La página del pedido pregunta cada 10 segundos** mientras puede avanzar y está a la vista.
- **El enlace es privado:** la página no lo revela a otros sitios (`referrer`), y quien lo tenga ve el pedido.

## Cómo se comprueba

| Qué | Dónde |
|---|---|
| El código y el HTML, con las reglas de Angular (D51). Un aviso es un error, y cada excepción lleva su motivo | `npm run lint` |
| Unir los datos, la bolsa, el listado, los precios y los favoritos | `npm test` |
| Contra Musa real: las 24 piezas, filtros, volver atrás, agotado, Musa caída, sin enlaces muertos, accesibilidad (axe) y celular. Y compras reales: de la pieza al pedido, doble clic, corte de red, pieza que se agota, precio que cambia y pedido ajeno. El selector de idioma y el menú, solo con el teclado | `npm run e2e` |

## Riesgos conocidos

| Riesgo | Estado |
|---|---|
| Las unidades pueden cambiar mientras se navega | Aceptado: la bolsa vuelve a preguntar, y Musa decide al comprar |
| La lista de piezas está en Musa y su ficha, aquí | Una pieza sin ficha no se ve; una prueba cuenta las 24 |
| Las herramientas de compilación tienen avisos de seguridad sin corrección | Abierto. No llegan a la tienda compilada |

## Las fotos

Se guardan con el código de su pieza (`PINT-101.png`) en `../imagenes-tienda`, y `python3 tools/photos.py` las prepara. Necesita Pillow.

**Una pieza sin foto no se muestra** en la tienda compilada. En desarrollo sale con un recuadro gris.

## Cambiar un texto

1. En el código, en inglés y con su identificador: `i18n="@@area.nombre"`.
2. `npm run extract-i18n`
3. `python3 tools/translate.py nuevos.json`, con `{"area.nombre": "texto en español"}`. Si falta alguno, lo dice.
