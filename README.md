# TUTLY (Versión Beta)

**TUTLY** es una plataforma web de tutorías académicas asincrónicas para estudiantes de bachillerato y docentes/tutores. Resuelve el bloqueo puntual al hacer tareas permitiendo enviar una duda (texto o foto del ejercicio) y recibir una explicación corta en audio o texto con el porqué del procedimiento.

---

## Captura / Demo

- **App web (HTTPS en Vercel):** `https://<tu-despliegue>.vercel.app` *(reemplazar con la URL activa de tu proyecto en Vercel o agregar aquí una captura de pantalla de la vista principal).*
- **Ejecución local:** `http://localhost:5173/`

---

## Funcionalidades principales (MVP actual)

- **Página de inicio (`/`):** Presentación de la plataforma, indicador visible de **Versión beta** y navegación principal.
- **Pantalla «Acerca de» (`/acerca`):** Información académica del proyecto estudiantil (PUCE), alcance de la versión beta, uso de datos y correo del equipo.
- **Acceso y Registro (`/login`, `/registro`):**
  - Acceso rápido de 1 clic con **3 cuentas de prueba ficticias** precargadas (`prueba1`, `prueba2`, `prueba3`) para probar sin ingresar datos reales.
  - Formulario de registro con campos mínimos indispensables y casilla de consentimiento **desmarcada por defecto** vinculada a la Política de Privacidad.
- **Panel de tutoría (`/panel`):**
  - **Vista Estudiante:** Envío de dudas por materia con foto opcional (comprimida en el cliente para ahorrar datos móviles), historial de consultas y reproducción de explicaciones.
  - **Vista Docente/Tutor:** Filtro de consultas (`Pendientes`, `Resueltas`, `Todas`), grabación de audio corto desde navegador, carga de audio o respuesta escrita.
  - **Eliminación de cuenta y datos:** Botón directo dentro del panel para borrar el perfil y todas sus consultas asociadas.
- **Documentos legales (`/privacidad`, `/terminos`):** Política de Privacidad y Términos de uso académico responsable.

---

## Tecnologías usadas

- **Lenguaje:** JavaScript (ES Modules) + HTML5 / CSS3
- **Framework y librerías:** React 19, Vite 8, React Router DOM 7
- **Linter:** Oxlint
- **Base de datos:** Supabase *(proyecto pausado temporalmente; el prototipo beta actual opera con datos demostrativos locales en el navegador mientras se reactiva la conexión)*
- **Hosting:** Vercel (SPA con HTTPS y rewrites en `vercel.json`)

---

## Cómo instalarla y ejecutarla

Requisitos previos: **Node.js** (v18 o superior) y **npm**.

1. Clonar el repositorio:
   ```bash
   git clone https://github.com/ttutly/TUTLY.git
   cd TUTLY
   ```
2. Instalar dependencias:
   ```bash
   npm install
   ```
3. Iniciar el servidor de desarrollo local:
   ```bash
   npm run dev
   ```
4. Abrir en el navegador la dirección que muestra Vite (por defecto `http://localhost:5173/`).
5. Comandos adicionales de verificación:
   ```bash
   npm run lint    # Verifica reglas con Oxlint
   npm run build   # Genera la compilación de producción en dist/
   ```

---

## Configuración y cuentas

### Servicios y variables de entorno
- **Hosting (Vercel):** Sirve la aplicación bajo `https://` usando `vercel.json` para el enrutamiento SPA.
- **Base de datos (Supabase — pendiente de reactivación):** Cuando se conecte el proyecto de Supabase, las credenciales públicas del cliente deben configurarse fuera del repositorio mediante variables de entorno (`.env.local` en local y Environment Variables en Vercel):
  ```env
  VITE_SUPABASE_URL=<URL_DEL_PROYECTO_SUPABASE>
  VITE_SUPABASE_ANON_KEY=<ANON_KEY_DE_SUPABASE>
  ```
- **Servicios de IA:** Esta versión beta **no** envía consultas a APIs externas de inteligencia artificial.
- **Seguridad:** No subas archivos `.env` ni claves o contraseñas reales al repositorio (`.gitignore` excluye `.env*`, `node_modules/` y `dist/`).

### Cuentas de prueba (datos ficticios)
El prototipo incluye 3 usuarios ficticios precargados accesibles con un clic desde `/login` para pruebas:
- `prueba1@ejemplo.com` — **Estudiante Uno** (`2.º BGU, paralelo A`)
- `prueba2@ejemplo.com` — **Estudiante Dos** (`3.º BGU, paralelo B`)
- `prueba3@ejemplo.com` — **Docente Prueba** (`Matemáticas`)

---

## Estructura del proyecto

```text
TUTLY/
├── public/                 # Recursos estáticos (favicon e íconos)
├── src/
│   ├── assets/             # Imágenes y recursos internos
│   ├── components/
│   │   └── Navbar.jsx      # Barra de navegación superior con etiqueta Versión beta
│   ├── data/
│   │   └── demoStore.js    # Estado demostrativo local y datos semilla ficticios
│   ├── Acerca.jsx          # Pantalla «Acerca de» (identidad académica PUCE)
│   ├── App.jsx             # Definición de rutas de la aplicación
│   ├── Landing.jsx         # Página de inicio
│   ├── Login.jsx           # Inicio de sesión, acceso rápido demo y registro
│   ├── Panel.jsx           # Panel de estudiante y docente/tutor + borrado de cuenta
│   ├── Privacidad.jsx      # Política de Privacidad
│   ├── Terminos.jsx        # Términos y Condiciones
│   └── main.jsx            # Punto de entrada React
├── .gitignore              # Exclusión de node_modules, dist y archivos .env
├── index.html              # Documento HTML base
├── package.json            # Dependencias y scripts npm
├── vercel.json             # Configuración de rewrites SPA para Vercel
├── vite.config.js          # Configuración de Vite
└── LICENSE                 # Licencia MIT
```

---

## Privacidad y datos

La aplicación aplica principio de minimización de datos (ver detalle en `/privacidad` y `/acerca`):
- **Datos solicitados:** Nombre o alias, rol (`estudiante` o `docente`), curso/paralelo o materia, correo electrónico y contraseña, además del contenido académico de la duda (texto, foto o audio).
- **Datos que NO se piden:** Cédula, dirección domiciliaria, teléfono, calificaciones reales, datos de salud ni ubicación en vivo.
- **Consentimiento y control:** El registro exige marcar explícitamente la aceptación de la Política de Privacidad (desmarcada por defecto) y el usuario puede eliminar su cuenta y todas sus consultas desde el botón **«Eliminar mi cuenta y datos»** en `/panel`.

---

## Equipo y contacto

**Autores:**
- Michael López
- Oscar Chichango
- Bryan Proaño
- Joel Nasevilla

**Contacto de soporte del equipo:**
- **Teléfono:** `0979232463`
- **Correo del equipo:** `equipo@tutly.app`
- **Privacidad:** `privacidad@tutly.app`

> Proyecto académico estudiantil de la carrera de Ingeniería de Sistemas de Información de la Pontificia Universidad Católica del Ecuador (PUCE), asignatura Emprendimiento Tecnológico, desarrollado con metodología de aprendizaje-servicio y con el apoyo de la Coordinación de Aprendizaje-Servicio. No es un producto oficial de la PUCE. Profesor tutor: Ing. Francisco Rodríguez, MsC · `frodriguez@puce.edu.ec`.

---

## Licencia y estado

- **Licencia:** [MIT License](LICENSE)
- **Versión / Estado actual:** `v0.0.0` — **Versión beta (MVP frontend demostrativo)**
- **Pendiente por hacer:**
  - Reactivar el proyecto de Supabase y conectar autenticación real, base de datos con reglas de acceso (RLS) y almacenamiento multimedia (Storage) para fotos y audios.
  - Mejorar la compatibilidad de grabación de audio entre Android/Chrome y Safari/iOS y corregir detalles menores del formulario de carga de archivos.
  - Completar pruebas en campo con usuarios en dispositivos Android externos con datos móviles y registrar las capturas finales de despliegue y topes de consumo.
