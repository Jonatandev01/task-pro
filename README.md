# TODO List — Mini SPA (React + Firebase)

Mini Single Page Application que cumple con los requisitos de tu actividad:

- **SPA con React + Hooks** (`useState`, `useEffect`, `useMemo`, `useCallback`) y un **custom hook** `useTasks`.
- **Backend con Firebase (Firestore):** al menos dos endpoints: `POST` (crear tarea con `addDoc`) y `GET` (lectura en tiempo real con `onSnapshot`). También incluye `PATCH/PUT` y `DELETE`.
- **Diseño agradable** con CSS moderno, accesible y responsivo.
- **Código limpio** y organizado por *components*, *hooks* y *services*.
- **Listo para producción** con Vite. Incluye guía de despliegue en Vercel/Netlify.

## 1) Requisitos previos

- Node.js 18+ y npm
- Cuenta de Firebase y un proyecto creado
- Habilitar **Cloud Firestore** en modo producción (luego ajusta reglas).

## 2) Configurar Firebase

1. En Firebase Console crea un *Web App* y copia las credenciales.
2. Crea un archivo `.env` en la raíz copiando de `.env.example`:

```
VITE_FIREBASE_API_KEY=tu_api_key
VITE_FIREBASE_AUTH_DOMAIN=tu_auth_domain
VITE_FIREBASE_PROJECT_ID=tu_project_id
VITE_FIREBASE_STORAGE_BUCKET=tu_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=tu_sender_id
VITE_FIREBASE_APP_ID=tu_app_id
```

3. En **Firestore**, crea la colección `tasks` (se crea automáticamente al insertar la primera tarea).
4. Reglas básicas (ajústalas para producción según tus necesidades):

```js
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /tasks/{docId} {
      allow read, write: if true; // demo (no usar en producción real)
    }
  }
}
```

## 3) Ejecutar en local

```bash
npm install
npm run dev
```

Abre http://localhost:5173

## 4) Scripts de producción

```bash
npm run build
npm run preview
```

La carpeta `dist/` es la que se despliega.

## 5) Despliegue rápido (Vercel)

1. Sube este repo a **GitHub**.
2. En **Vercel**, importa el repo, agrega las variables de entorno (sección *Environment Variables*) con las de `.env`.
3. Deploy y listo. La app quedará pública (usa la URL que Vercel te da).

> Alternativas: Netlify, Cloudflare Pages, Firebase Hosting.

## 6) Estructura del proyecto

```
.
├─ src/
│  ├─ components/
│  │  ├─ TaskForm.jsx
│  │  └─ TaskRow.jsx
│  ├─ hooks/
│  │  └─ useTasks.js
│  ├─ services/
│  │  ├─ firebase.js
│  │  └─ tasks.js
│  ├─ App.jsx
│  ├─ main.jsx
│  └─ styles.css
├─ index.html
├─ package.json
├─ vite.config.js
├─ .env.example
└─ README.md
```

## 7) Rúbrica → cómo la atendemos

- **Diseño (2.5):** interfaz limpia, accesible, responsiva y con microinteracciones.
- **Funcionalidad (2.5):** conexión a Firebase con lectura en tiempo real y escritura.
- **Hooks (2.5):** `useState`, `useEffect`, `useMemo`, `useCallback` + *custom hook* `useTasks`.
- **Calidad de código (2.5):** separación por capas (componentes/hooks/servicios), nombres claros, comments puntuales.

## 8) Extras sugeridos (opcional)

- Confirmación al eliminar.
- Edición inline del título de la tarea.
- Autenticación con Firebase Auth para tener tareas por usuario.
- Pruebas con Vitest/RTL.
```

