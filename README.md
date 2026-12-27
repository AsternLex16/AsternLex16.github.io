# Portfolio

Sitio estático personal de Joseph Moreno Inca.

## Regla de aislamiento

El portfolio y `love/` son proyectos independientes. No vincularlos entre sí ni compartir recursos, código, navegación, estilos o datos. Excluir el entorno personal del sitemap y de los índices del portfolio. Mantener cada cambio dentro del proyecto que corresponda.

## Estructura

```text
.
├── assets/
│   ├── documents/
│   │   └── cv.pdf
│   └── icons/
│       └── favicon.svg
├── src/
│   ├── locales/
│   │   ├── en.json
│   │   └── es.json
│   ├── scripts/
│   │   ├── i18n.js
│   │   └── main.js
│   └── styles/
│       └── main.css
├── CNAME
└── index.html
```

## Convenciones

- `index.html` mantiene la estructura y usa keys `data-i18n`.
- `src/locales/*.json` contiene el contenido traducible.
- `src/scripts/i18n.js` detecta idioma, carga JSON y aplica traducciones.
- `src/scripts/main.js` contiene interacciones visuales, tema, navegación y filtros.
- `src/styles/main.css` contiene la capa visual responsive.
- `assets/` concentra documentos e íconos.
