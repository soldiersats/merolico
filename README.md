# Merolico

**Compra, vende y descubre.**

Merolico es un marketplace social abierto: cualquier persona puede publicar artículos, sin necesidad de tener una tienda o negocio. El feed principal prioriza las publicaciones más recientes.

## Estado actual

Esta primera entrega incluye:
- Aplicación web responsive con React, TypeScript y Vite.
- Portada y feed visual con orden cronológico.
- Búsqueda y filtros por categoría.
- Tarjetas de publicaciones con reacciones persistentes.
- Registro e inicio de sesión con Supabase Auth, cierre de sesión y sincronización del perfil.
- Publicación real para usuarios autenticados, con hasta 5 archivos JPG/PNG/WEBP o vídeo MP4, de hasta 10 MB cada uno.\n- Reacciones persistentes, comentarios públicos y mensajería privada entre comprador y vendedor.
- Subida de archivos a `merolico-media`; los anuncios pasan de borrador a publicados después de completar las fotos.
- Feed conectado a Supabase: consulta anuncios publicados, perfiles y fotos, ordenados por fecha descendente.
- Actualización del feed cuando se publica un anuncio.
- Bucket público `merolico-media` existente para imágenes y vídeos.

**Estado de los datos:** actualmente la base de datos no contiene publicaciones publicadas, por lo que el feed aparecerá vacío hasta que alguien publique. El registro, publicación, reacciones, comentarios y mensajería están implementados en el código. Falta probarlos con dos cuentas reales y confirmar la compilación en GitHub Actions o en un entorno local. El feed usa el cliente público y las políticas RLS existentes.

## Requisitos

- Node.js 20 o superior
- npm

## Ejecutar en local

1. Instala dependencias:

   ```bash
   npm install
   ```

2. Copia `.env.example` a `.env.local` y completa las credenciales públicas del proyecto Supabase:

   ```env
   VITE_SUPABASE_URL=https://TU_PROYECTO.supabase.co
   VITE_SUPABASE_PUBLISHABLE_KEY=TU_CLAVE_PUBLISHABLE
   ```

3. Inicia el servidor:

   ```bash
   npm run dev
   ```

4. Comprueba la compilación:

   ```bash
   npm run build
   ```

Nunca pongas una clave `service_role` o una clave secreta en variables `VITE_*` ni en el navegador. Usa únicamente la clave publishable en el cliente.

## Próximas fases

1. Probar registro, confirmación de correo, publicación y subida de fotos con una cuenta real.
2. Persistir reacciones y favoritos.
3. Añadir comentarios y mensajería.
4. Preparar PWA, despliegue web y empaquetado Android.
