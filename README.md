# Mantenimiento del auto

App para llevar el mantenimiento del auto. Funciona sin internet y se puede convertir en APK de Android.

## Funciones

- **Cambio de aceite:** próximo cambio = kilómetros actuales + valor fijo (10.000 km por defecto, editable).
- **Cambio de correa:** igual, con valor fijo de 40.000 km por defecto, editable.
- **Otros:** cubiertas, frenos y otros (este último con campo de texto).
- Cada registro guarda fecha (calendario), kilómetros, costo y valor fijo.
- Historial por sección, con borrado de registros.
- Números con punto de miles mientras se escribe.
- Exportar e importar datos para cambiar de celular.

## Cómo usarla

Abrí `index.html` en el navegador del celular o convertila en APK.

Los datos se guardan en el propio dispositivo (almacenamiento local). No se suben a ningún servidor.

## Convertir a APK

1. Armá un ZIP con `index.html` en la raíz.
2. Subilo a https://freewebtoapk.com/generator/download-apk
3. Descargá e instalá el APK.

## Cambiar de celular

1. En el celular viejo: **Exportar / Importar → Copiar texto**.
2. Mandate el texto (por ejemplo por WhatsApp).
3. En el celular nuevo: pegalo en el cuadro y tocá **Importar**. Se suman los registros nuevos, sin borrar los existentes.

En el APK, "Exportar archivo" puede no estar disponible. Usá "Copiar texto".
