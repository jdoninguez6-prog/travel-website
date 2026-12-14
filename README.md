# Wanderly

Wanderly es una aplicación full stack para descubrir destinos de todo el mundo y reservar tu próximo viaje. Puedes buscar destinos, filtrarlos por región, ver el clima en tiempo real y, con tu cuenta, reservar viajes y gestionarlos desde "Mis viajes".

Proyecto final del programa de desarrollo web de TripleTen.

## Enlaces

- Front end: https://wanderly-sigma-ashy.vercel.app
- API: https://wanderly-api.vercel.app

## Funcionalidades

- Página principal con buscador de destinos y una cuadrícula de destinos destacados.
- Filtro por región (Norteamérica, Sudamérica, Europa, Asia, África y Oceanía).
- Lista de destinos con botón "Mostrar más" y mensaje cuando no hay resultados.
- Clima en tiempo real de cada destino (API de Open-Meteo) y pronóstico de 7 días.
- Registro e inicio de sesión con JWT. La sesión se restaura al recargar la página.
- Reserva de viajes desde la página de cada destino (fechas, viajeros y estilo de viaje).
- Página protegida "Mis viajes" con las reservas de cada persona, que se pueden eliminar.
- Avisos en pantalla después de cada acción.
- Diseño adaptable desde 320 px hasta pantallas grandes.

## Tecnologías

**Front end (`client`):** React 19, TypeScript, Vite, React Router, CSS con Flexbox y Grid.

**API (`server`):** Node.js, Express 5, TypeScript, MongoDB con Mongoose, JWT, bcrypt, CORS y express-rate-limit.

**API third-party:** [Open-Meteo](https://open-meteo.com/) (no necesita clave).

## Ejecutar en local

Requisitos: Node.js 20 o superior y MongoDB corriendo en `mongodb://127.0.0.1:27017`.

No hace falta crear archivos `.env`: en desarrollo la API y el front end usan los mismos valores que aparecen en `server/.env.example` y `client/.env.example`.

Desde la raíz del repositorio:

    npm install
    npm run install:all
    npm run dev

O cada parte por separado:

    cd server
    npm install
    npm run dev      # API en http://localhost:3001

    cd client
    npm install
    npm run dev      # Front end en http://localhost:3000

Otros scripts del servidor: `npm run build` compila a `dist` y `npm start` arranca la versión compilada.

## Variables de entorno

| Variable | Dónde | Descripción |
| --- | --- | --- |
| `MONGO_URL` | server | Dirección de la base de datos |
| `JWT_SECRET` | server | Clave para firmar los tokens |
| `CLIENT_ORIGIN` | server | Orígenes permitidos por CORS, separados por coma |
| `PORT` | server | Puerto de la API (3001 por defecto) |
| `NODE_ENV` | server | Con `production` todas las variables anteriores son obligatorias |
| `VITE_API_URL` | client | Dirección de la API |
| `VITE_WEATHER_API_URL` | client | Dirección de Open-Meteo |

## API

| Método | Ruta | Autorización | Descripción |
| --- | --- | --- | --- |
| GET | `/health` | No | Comprobación del servicio |
| POST | `/signup` | No | Registro (`email`, `password`, `name`) |
| POST | `/signin` | No | Inicio de sesión, devuelve el JWT |
| GET | `/users/me` | Sí | Correo y nombre de la persona conectada |
| GET | `/bookings` | Sí | Reservas de la persona conectada |
| POST | `/bookings` | Sí | Crea una reserva |
| DELETE | `/bookings/:bookingId` | Sí | Elimina una reserva propia |

Las rutas protegidas esperan el encabezado `Authorization: Bearer <token>`.
