# Musa Online

La tienda de [Musa](https://github.com/CristianSifuentes/Musa) para el comprador: 24 piezas de arte y diseño, compra como invitado y pago simulado. Nace como copia de [Vestra](https://github.com/CristianSifuentes/vestra) (`ba7ae2e`): mismo diseño y mismos estilos. La estructura del código es ya la suya, por funcionalidades.

**Estado:** completa en local: las 24 piezas con su foto, compra como invitado y seguimiento del pedido. La intención, las decisiones y los resultados están en Musa: `docs/musa-v2/18-tienda.md`.

**Es una demostración.** Las piezas, los artistas y las fotos son inventados; no se cobra ni se envía nada.

## Ejecutar

Musa tiene que estar levantada (`tools/verificacion/levantar.sh`, en su repositorio) y con la colección creada (`tools/tienda/coleccion.sh crear`).

| Qué | Comando |
|---|---|
| La tienda en español, en http://localhost:4300 | `npm start` |
| En inglés | `npm run start:en` |
| Pruebas | `npm test` |
| Revisar el código (lint) | `npm run lint` |
| Pruebas en el navegador, contra Musa real | `npm run e2e` |
| Compilar los dos idiomas: español en `/`, inglés en `/en/` | `npm run build` |

Compilada, la sirve el gateway de Musa a quien entra desde fuera con el código de comprador.

## Las fotos

Se guardan con el código de su pieza (`PINT-101.png`) en `../imagenes-tienda`, y `python3 tools/photos.py` las prepara. Necesita Pillow.

**Una pieza sin foto no se muestra** en la tienda compilada. En desarrollo sale con un recuadro gris.

## Cambiar un texto

1. En el código, en inglés y con su identificador: `i18n="@@area.nombre"`.
2. `npm run extract-i18n`
3. `python3 tools/translate.py nuevos.json`, con `{"area.nombre": "texto en español"}`. Si falta alguno, lo dice.

La estructura y lo que cambia frente a Vestra: [`ARCHITECTURE.md`](ARCHITECTURE.md).
