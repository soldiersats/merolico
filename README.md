# Merolico

**Compra, vende y descubre.**

Merolico es un marketplace social abierto: cualquier persona puede publicar artículos, sin necesidad de tener una tienda o negocio. El feed principal prioriza las publicaciones más recientes.

## Estado actual

Esta primera entrega incluye:
- Aplicación web responsive con React, TypeScript y Vite.
- Portada y feed visual con orden cronológico.
- Búsqueda y filtros por categoría.
- Tarjetas de publicaciones y guardado visual de favoritos.
- Modal inicial de publicación.
- Feed conectado a Supabase: consulta anuncios publicados, perfiles y fotos, ordenados por fecha descendente.
- Actualización automática del feed ante cambios en publicaciones y archivos multimedia.
- Bucket público `merolico-media` existente para imágenes y vídeos.

**Estado de los datos:** actualmente la base de datos no contiene publicaciones publicadas, por lo que el feed aparecerá vacío hasta que alguien publique. La lectura del feed ya está conectada; el formulario de publicación, la autenticación, los favoritos persistentes y la mensajería aún están pendientes. El feed usa el cliente público y las políticas RLS existentes.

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

1. Activar registro/inicio de sesión y creación automática del perfil.
2. Implementar publicación con fotos en `merolico-media`.
3. Persistir reacciones y favoritos.
4. Añadir comentarios y mensajería.
5. Preparar PWA, despliegue web y empaquetado Android.
