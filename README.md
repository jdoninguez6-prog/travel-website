# Wanderly

Wanderly es una aplicación web para descubrir destinos de todo el mundo y planear tu próximo viaje. Puedes buscar destinos, filtrarlos por región, ver los detalles de cada lugar y comparar precios.

Proyecto final del programa de desarrollo web de TripleTen.

## Funcionalidades

- Página principal con buscador de destinos y una cuadrícula de destinos destacados.
- Filtro por región (Norteamérica, Sudamérica, Europa, Asia, África y Oceanía).
- Lista de destinos con botón "Mostrar más" y mensaje cuando no hay resultados.
- Clima en tiempo real de cada destino (API de Open-Meteo), con animación de carga y mensaje de error si la solicitud falla.
- Página de detalle para cada destino con el pronóstico de los próximos 7 días.
- El clima se guarda en localStorage durante 30 minutos para no repetir solicitudes.
- Página "Sobre el autor".
- Diseño adaptable desde 320 px hasta pantallas grandes.

## Tecnologías

- React 19 y TypeScript
- Vite
- React Router
- CSS con Flexbox y Grid, normalize.css y la fuente Inter
- API third-party: [Open-Meteo](https://open-meteo.com/) (no necesita clave)

## Ejecutar en local

    cd client
    cp .env.example .env
    npm install
    npm run dev

La aplicación abre en http://localhost:3000.

## Despliegue

https://wanderly-sigma-ashy.vercel.app
