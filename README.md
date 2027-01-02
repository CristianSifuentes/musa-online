# Musa Online

**La tienda de arte para quien compra:** 24 piezas, compra como invitado y seguimiento del pedido, en español e inglés. Angular 22.

Es parte de **[Musa Platform](https://github.com/CristianSifuentes/musa-platform)**. El backend es [Musa](https://github.com/CristianSifuentes/Musa) y el panel, [musa-web](https://github.com/CristianSifuentes/musa-web).

```mermaid
flowchart LR
    shop["musa-online<br/>:4300"] -->|"/api/shop"| gw["Gateway de Musa<br/>:7283"]
    gw -->|"mirar"| r["Catalog.Api.Read"]
    gw -->|"comprar"| s["Sales"]
```

## Ejecutar

Primero levanta Musa (`tools/verificacion/levantar.sh`, en su repositorio): también crea las 24 piezas. Después, aquí, `npm ci`.

| Qué | Comando |
|---|---|
| Abrir la tienda en http://localhost:4300 | `npm start` |
| Abrirla en inglés | `npm run start:en` |
| Pruebas unitarias | `npm test` |
| Pruebas en el navegador, contra Musa real | `npm run e2e` |
| Lint y límites entre carpetas | `npm run lint` · `npm run boundaries` |
| Compilar los dos idiomas | `npm run build` |

## Lo que hay que saber

- **Es una demostración:** las piezas, los artistas y las fotos son inventados. No se cobra ni se envía nada.
- **Precios y unidades vienen de Musa.** Aquí solo están las fichas y las fotos.
- **No hay cuentas.** La bolsa y los favoritos viven en el navegador.
- **El pedido se sigue con un enlace firmado,** que no muestra el correo ni la calle.

## Estructura

| Carpeta | Contiene |
|---|---|
| `src/app/features` | Una carpeta por funcionalidad: `home`, `listing`, `product`, `bag`, `checkout`, `order`… Una no importa a otra |
| `src/app/core` | Lo que usan varias: cabecera, pie, catálogo, bolsa y favoritos |
| `src/app/shared` | Piezas que solo se ven: tarjeta, precio y campos |

Nació como copia de Vestra, otra tienda propia. Diseño, fotos y traducciones: **[ARCHITECTURE.md](ARCHITECTURE.md)**.
