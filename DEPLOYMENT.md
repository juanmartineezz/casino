# 🚀 Guía de Despliegue - Casino de Lujo

Tu aplicación está lista para producción! Aquí están las opciones para desplegarla:

## ✅ Build Completado

El directorio `dist/` contiene todos los archivos optimizados para producción.

---

## 🎯 Opción 1: Vercel (Recomendado - MÁS FÁCIL)

### Pasos:
1. Instala Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Despliega con un comando:
   ```bash
   vercel
   ```

3. Sigue las instrucciones en pantalla (presiona Enter en todas)

4. Tu app estará en: `https://tu-casino.vercel.app`

### Alternativa (Sin CLI):
1. Ve a [vercel.com](https://vercel.com)
2. Conecta tu GitHub/GitLab
3. Importa este repositorio
4. ¡Vercel lo despliega automáticamente!

---

## 🌐 Opción 2: Netlify

### Con Netlify CLI:
1. Instala Netlify CLI:
   ```bash
   npm install -g netlify-cli
   ```

2. Despliega:
   ```bash
   netlify deploy --prod
   ```

### Con interfaz web:
1. Ve a [netlify.com](https://netlify.com)
2. Arrastra la carpeta `dist/` a Netlify Drop
3. ¡Listo!

---

## 🐙 Opción 3: GitHub Pages

1. Instala gh-pages:
   ```bash
   npm install --save-dev gh-pages
   ```

2. Agrega a `package.json`:
   ```json
   "scripts": {
     "deploy": "gh-pages -d dist"
   }
   ```

3. Despliega:
   ```bash
   npm run deploy
   ```

---

## 🔥 Opción 4: Firebase Hosting

1. Instala Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Inicia sesión:
   ```bash
   firebase login
   ```

3. Inicializa:
   ```bash
   firebase init hosting
   ```
   - Selecciona "Use an existing project" o crea uno nuevo
   - Public directory: **dist**
   - Configure as single-page app: **Yes**

4. Despliega:
   ```bash
   firebase deploy
   ```

---

## 🖥️ Opción 5: Servidor Propio (VPS)

Si tienes un servidor con Node.js:

1. Instala un servidor estático:
   ```bash
   npm install -g serve
   ```

2. Sirve la carpeta dist:
   ```bash
   serve -s dist -p 3000
   ```

3. Con Nginx:
   ```nginx
   server {
       listen 80;
       server_name tudominio.com;
       root /ruta/a/dist;
       
       location / {
           try_files $uri $uri/ /index.html;
       }
   }
   ```

---

## 📦 Archivos Incluidos

- ✅ `vercel.json` - Configuración para Vercel
- ✅ `netlify.toml` - Configuración para Netlify
- ✅ `.gitignore` - Archivos a ignorar en Git
- ✅ `dist/` - Build de producción optimizado

---

## 🎨 Características de tu Casino

- 🎰 Ruleta Europea con bolita giratoria
- 🃏 Blackjack con efectos de partículas
- 🐎 Carreras de Caballos con polvo y efectos
- 🎰 Tragamonedas con monedas cayendo
- 💰 Sistema de balance virtual
- ✨ Animaciones con Framer Motion
- 📱 Diseño responsive

---

## 🔧 Comandos Útiles

```bash
# Desarrollo
npm run dev

# Build de producción
npm run build

# Preview del build
npm run preview

# Limpiar y rebuilder
rm -rf dist node_modules
npm install
npm run build
```

---

## 🌟 Recomendación

**Para empezar rápido: Usa Vercel**
- Es gratis
- Despliegue en 30 segundos
- HTTPS automático
- CDN global
- Actualizaciones automáticas desde Git

¡Tu Casino de Lujo está listo para brillar en producción! 🎰✨
