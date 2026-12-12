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
- Cliente Supabase preparado para configurarse mediante variables de entorno.

**Importante:** los anuncios visibles ahora son datos de demostración. El formulario, los favoritos, los perfiles, el inicio de sesión y la mensajería todavía no guardan datos reales. El esquema y las políticas RLS de la base de datos ya se han inspeccionado; la conexión funcional del feed y la publicación será el siguiente paso.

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

1. Conectar el feed público a `listings`, `profiles` y `listing_media`.
2. Activar autenticación y perfiles públicos.
3. Implementar publicación con fotos y feed ordenado por fecha.
4. Añadir comentarios, reacciones y mensajería.
5. Preparar PWA y empaquetado Android.
