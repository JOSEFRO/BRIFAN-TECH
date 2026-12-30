# BRIFAN TECH — Integración de IA (fundación)

Estado: **diseño técnico / piloto local pendiente**  
Proyecto: `JOSEFRO/BRIFAN-TECH`  
Gateway evaluado: [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi)

## Objetivo

Preparar BRIFAN TECH para consumir un gateway compatible con la API de OpenAI sin acoplar la aplicación a un proveedor o modelo concreto. La primera prueba será privada y local; no habilita todavía un asistente público en GitHub Pages.

## Restricción arquitectónica actual

BRIFAN TECH se publica como sitio estático en GitHub Pages (React 19, TypeScript, Vite 7). El navegador no es un lugar seguro para guardar una clave de FreeLLMAPI ni credenciales de proveedores. Por tanto:

- No añadir claves de IA a variables `VITE_*`, al bundle del frontend, al repositorio ni a GitHub Pages.
- No llamar al gateway directamente desde el navegador con una clave secreta.
- No abrir el puerto del gateway a Internet ni exponer el dashboard administrativo.
- No enviar contraseñas, tokens de sesión, datos privados de usuarios ni información personal a modelos externos.

## Alcance del primer piloto

1. Mantener intactos los flujos actuales de Supabase (Auth, RLS, Storage, publicaciones y comunidad).
2. Ejecutar FreeLLMAPI localmente para pruebas de desarrollo y experimentación.
3. Validar desde un entorno local controlado el endpoint compatible `/v1/chat/completions`, el modelo de enrutamiento seleccionado, los límites, el comportamiento de fallback y los errores.
4. Registrar qué proveedor/modelo atendió la solicitud y el uso informado por el gateway, sin registrar contenido sensible de prompts.
5. Mantener el asistente desactivado en producción hasta disponer de un backend autenticado y desplegado de forma segura.

## Arquitectura prevista

```text
BRIFAN TECH (React / GitHub Pages)
             |
             | solo HTTPS y sesión autenticada
             v
Backend protegido (pendiente de elegir y desplegar)
             |
             | secreto almacenado en servidor
             v
FreeLLMAPI (piloto local; no público)
             |
             v
Proveedores/modelos habilitados por el propietario
```

El frontend solo hablará con un endpoint propio del backend. El backend verificará la sesión y los permisos, aplicará límites de uso y validará tamaño/formato de mensajes antes de llamar al gateway.

## Variables y secretos

No crear variables `VITE_FREELLMAPI_*`. Las variables privadas se configurarán únicamente en el entorno del servidor cuando exista un backend:

- `FREELLMAPI_BASE_URL`: URL interna/privada del gateway.
- `FREELLMAPI_API_KEY`: clave unificada del gateway.
- `FREELLMAPI_DEFAULT_MODEL`: modelo o estrategia de enrutamiento aprobada.

Los nombres anteriores son una propuesta de configuración del backend; todavía no están conectados al frontend ni a un despliegue.

## Evaluación de FreeLLMAPI

La documentación del proyecto describe una API compatible con OpenAI, incluyendo `/v1/chat/completions` y `/v1/models`, con estrategias de enrutamiento y fallback. También declara que el uso de los niveles gratuitos es para experimentación personal y no debe considerarse una base de inferencia estable para producción. Se deben respetar los términos y límites de cada proveedor.

Referencias:
- [Repositorio y advertencia de uso](https://github.com/tashfeenahmed/freellmapi)
- [Documentación de instalación](https://github.com/tashfeenahmed/freellmapi/blob/main/docs/en/README.md)
- [Referencia de API](https://github.com/tashfeenahmed/freellmapi/blob/main/docs/en/api/01-rest-api.md)

## Criterios para avanzar a una integración funcional

- [ ] Confirmar que el gateway arranca en el equipo de desarrollo.
- [ ] Añadir y validar proveedores/modelos permitidos, revisando sus términos y límites.
- [ ] Probar chat, timeout, errores 429/5xx y fallback.
- [ ] Elegir un backend compatible con el despliegue actual.
- [ ] Implementar autenticación, autorización, rate limiting y límites de coste/uso en servidor.
- [ ] Definir retención mínima y tratamiento de prompts; no guardar conversaciones por defecto.
- [ ] Añadir pruebas automatizadas y manejo de errores en español.
- [ ] Hacer revisión de seguridad y pruebas funcionales antes de habilitar cualquier interfaz.
- [ ] Mantener el asistente apagado en producción hasta aprobar todos los puntos.

## Estado de esta entrega

Esta entrega solo documenta la arquitectura y los controles de seguridad. No instala FreeLLMAPI, no crea un endpoint público, no modifica Supabase, no añade dependencias y no cambia el comportamiento de BRIFAN TECH.
