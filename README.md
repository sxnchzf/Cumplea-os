# Cumpleaños de Dania Eileen 🌷✨

Esta es una aplicación mágica y personalizada creada para celebrar el cumpleaños de **Dania Eileen Ayala Hernández**.

## Características
- 🎨 Estilo artístico 2D dibujado a mano.
- 💎 Colores turquesa y rosas rojas (favoritos de Dania).
- 🎵 Música de cumpleaños integrada.
- 🪄 Generación de poemas mágicos (con IA o pre-escritos para rapidez).
- 🎆 Explosiones de alegría y fuegos artificiales interactivos.
- 📱 Optimizado para dispositivos móviles (iPhone 8-14).
- 📳 Respuesta háptica (vibración) en interacciones clave.

## Cómo publicar en GitHub Pages 🚀

1. **Sube el código a GitHub**:
   - Crea un nuevo repositorio en GitHub.
   - Sube todos los archivos de este proyecto.

2. **Configura el despliegue**:
   - Ve a la pestaña **Settings** de tu repositorio.
   - En el menú lateral, selecciona **Pages**.
   - En "Build and deployment", elige **GitHub Actions** como fuente.

3. **Crea el flujo de trabajo (Workflow)**:
   - GitHub te sugerirá usar una plantilla de "Static HTML" o similar, pero lo mejor es crear un archivo en `.github/workflows/deploy.yml` con el siguiente contenido para que compile automáticamente:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches: ["main"]

permissions:
  contents: read
  pages: write
  id-token: write

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout
        uses: actions/checkout@v4
      - name: Set up Node
        uses: actions/setup-node@v4
        with:
          node-version: 20
          cache: 'npm'
      - name: Install dependencies
        run: npm install
      - name: Build
        run: npm run build
      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./dist

  deploy:
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    runs-on: ubuntu-latest
    needs: build
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

4. **¡Listo!**: Una vez que el "Action" termine, verás un link público (ej: `https://tu-usuario.github.io/nombre-repo/`) donde podrás ver la app desde cualquier lugar.

---
Hecho con Cariño para Dania Eileen. ❤️
