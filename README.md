# Landing page · Consultora ambiental

Landing page que desarrollé para una consultora ambiental emergente en México. El diseño parte de un sitio de referencia que me proporcionó el cliente: tomé su estructura como base y la adapté a las secciones de su plan estratégico. Antes de programar, presenté varias versiones de wireframes; la página está construida sobre la versión que el cliente aprobó.

## Tecnologías

- HTML5 semántico
- CSS3 con Bootstrap 5.3 recortado a las reglas que usa el sitio (≈5 KB comprimido en lugar de 31 KB)
- JavaScript propio sin dependencias: menú móvil, desplegables, resaltado del menú, carrusel y visor de la galería
- Fuentes e íconos alojados en el propio proyecto, sin servicios externos

## Características

- Diseño responsivo, probado en escritorio y en móvil (390 px).
- Paleta verde y dorado aplicada con la regla 60-30-10; todas las combinaciones de texto cumplen el contraste mínimo AA de WCAG 2.1.
- Accesibilidad: enlace para saltar al contenido, foco visible, botones de al menos 44 px y animaciones que se desactivan si el usuario prefiere menos movimiento.
- Sección de servicios con detalle desplegable, para mostrar los subservicios sin saturar la página.
- Botón flotante de WhatsApp con mensaje predefinido, en los colores de la paleta y sin tapar el pie de página en móvil.
- Imágenes del cliente optimizadas en WebP, sin metadatos y con carga diferida.

## Optimización SEO inicial

Investigué los términos con los que se buscan y se nombran los servicios ambientales en México, y los apliqué en la estructura, los títulos, los textos y las imágenes de la página. También incluí los aspectos técnicos para que Google pueda encontrarla, indexarla y entenderla: metadatos, Open Graph, datos estructurados de Schema.org, `sitemap.xml` con imágenes y `robots.txt`.

La idea es dejar la página preparada para posicionarse orgánicamente; no es posible garantizar una posición específica ni un tiempo determinado para aparecer en Google.

## Secciones

Inicio · Nosotros · Principios · Servicios · Por qué elegirnos · Sectores · Galería · Presencia · Contacto (pie de página)

## Estructura

    index.html                 Página completa
    assets/css/         Estilos y sistema de diseño
    assets/js/          Interacciones
    assets/img/         Imágenes y logotipo
    assets/fonts/       Tipografías (Poppins e Inter)
    assets/vendor/      Bootstrap (original y versión recortada)
    tools/              purge-bootstrap.py: regenera el CSS recortado de Bootstrap
    .htaccess           Compresión, caché y cabeceras de seguridad (Apache)
    robots.txt          Indicaciones para buscadores
    sitemap.xml         Mapa del sitio con imágenes
    site.webmanifest    Nombre, colores e íconos para móviles

## Mantenimiento

- **Bootstrap recortado:** si se agregan clases de Bootstrap al HTML, ejecutar `python3 tools/purge-bootstrap.py` para regenerar `bootstrap.custom.min.css`.
- **Caché:** CSS y JS se enlazan con `?v=N`. Al modificarlos, subir el número en `index.html`.
- **Script en línea:** la política de seguridad (`.htaccess`) permite solo el script en línea actual mediante su hash. Si se modifica, hay que recalcular el hash.

## Pendientes antes de publicar

- Contratar el dominio y reemplazar `www.ecoprot26.mx` (provisional) en `index.html`, `sitemap.xml` y `robots.txt`.
- Aviso de privacidad: hay un borrador en `../borradores/aviso-de-privacidad.html` (fuera del proyecto). Completar los datos `[REEMPLAZAR]`, que el cliente lo revise y luego reactivarlo (instrucciones dentro del archivo).
- Activar HTTPS en el hosting y descomentar la redirección y HSTS en `.htaccess`.
- Subir solo los archivos del sitio: las fotos originales están fuera del proyecto (`../fotos-originales-galeria/`).
- Crear el perfil de Google Business y, cuando existan, agregar redes sociales (`sameAs` en el JSON-LD).
- Con un dominio propio, cambiar los correos de Gmail/Outlook por `contacto@dominio`.

