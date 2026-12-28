# Forma

Biblioteca local de React y TypeScript. En el playground podés probar `Button`, `Switch`, `Checkbox` y `Disclosure`, cambiar texto, tamaño y color, y copiar el JSX que corresponde a la vista previa.

## Ejecutar el sitio

Entorno verificado: Linux x64, Node 22.23 y npm 10. La instalación sin red requiere los paquetes del lockfile en la caché local de npm.

```sh
npm ci --offline --ignore-scripts --no-audit --no-fund
npm run build
npm run preview
```

Abrí **http://127.0.0.1:5177/**. El build comprueba los tipos y genera `dist/` con HTML, JS y CSS locales. Para desarrollo, usá `npm run dev` en lugar de `preview`.

## Probar

Dejá libre el puerto 5177. Después del build, `npm test` levanta y cierra su propia vista previa de `dist/`. Usa Chromium local (Chrome Headless Shell en la caché de Playwright de Linux o `chromium` en el PATH). Podés indicar otro ejecutable con `CHROME_BIN`.

```sh
SCREENSHOTS=1 npm test
```

Las capturas quedan en `test-results/desktop.png` y `test-results/mobile.png`. Las pruebas cubren activación por teclado, cambios de propiedades, texto vacío, JSX, restablecimiento y ancho móvil. Simulan la escritura al portapapeles sin tocar el del sistema. No sustituyen una revisión con lector de pantalla.

## Usar los componentes

Desde un archivo dentro de `src/`, importá los componentes de `./components`; el módulo incluye sus estilos. El JSX del playground es un ejemplo de uso, no un paquete publicado.

```tsx
import { Button, Checkbox, Disclosure, Switch } from './components'

export function Demo() {
  return <>
    <Button label="Continuar" tone="blue" onClick={() => console.log('Activado')} />
    <Switch label="Modo lectura" />
    <Checkbox label="Mostrar guías" size="lg" />
    <Disclosure label="Ayuda">Usá Tab para recorrer los controles.</Disclosure>
  </>
}
```

Usá una etiqueta no vacía. `size` admite `sm`, `md` y `lg`; `tone`, `orange`, `blue` y `green`. Todos salvo `Disclosure` admiten `disabled`. El fondo claro u oscuro pertenece solo a la vista previa.

Con **Tab** recorrés los controles; con **Enter** activás botones o desplegás detalles, con **Espacio** cambiás las casillas e interruptores y con las **flechas** elegís tamaño y color. Cambiar de componente o restablecer vuelve a los valores iniciales.
