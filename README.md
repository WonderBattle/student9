# Mergington High School Activities API

Aplicación FastAPI para gestionar actividades extracurriculares en Mergington High School, con tests E2E automatizados mediante Playwright y despliegue continuo via GitHub Actions.

## 🚀 Demo en Vivo

- **Aplicación**: https://student9.genaicrew.com
- **Reporte de Tests**: https://student9.genaicrew.com/playwright/
- **Documentación API**: https://student9.genaicrew.com/docs

## 📋 Características

- **Backend**: FastAPI (Python) con API RESTful
- **Frontend**: HTML/CSS/JavaScript vanilla
- **Tests E2E**: Playwright con 12 tests automatizados
- **CI/CD**: GitHub Actions con ejecución en servidor remoto via SSH
- **SSL/HTTPS**: Certificados Let's Encrypt via Certbot
- **Reverse Proxy**: Nginx

## 🏗️ Arquitectura

```
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   GitHub Push   │──────▶│  GitHub Actions │──────▶│   SSH to Server │
└─────────────────┘      └─────────────────┘      └─────────────────┘
                                                           │
                                                           ▼
┌─────────────────┐      ┌─────────────────┐      ┌─────────────────┐
│   Nginx (443)   │◀─────│  Uvicorn (8009) │◀─────│   Git Pull      │
│    + SSL        │      │   FastAPI App   │      │   npm test      │
└─────────────────┘      └─────────────────┘      └─────────────────┘
        │
        ├──▶ /           → Proxy to FastAPI
        └──▶ /playwright → Static report files
```

## 🛠️ Tecnologías

| Componente | Tecnología |
|-----------|------------|
| Backend | Python 3.12 + FastAPI |
| Frontend | Vanilla JS + CSS |
| Tests E2E | Playwright (Chromium) |
| Servidor Web | Nginx |
| SSL | Let's Encrypt (Certbot) |
| CI/CD | GitHub Actions |
| OS | Ubuntu 24.04 LTS |

## 📁 Estructura del Proyecto

```
.
├── .github/
│   └── workflows/
│       └── e2e-tests.yml      # GitHub Actions workflow
├── e2e/
│   └── activities.spec.js     # Tests E2E de Playwright
├── src/
│   ├── app.py                 # Aplicación FastAPI
│   └── static/                # Frontend files
│       ├── index.html
│       ├── app.js
│       └── styles.css
├── report/                    # Reporte HTML de Playwright
├── playwright.config.js       # Configuración de Playwright
├── package.json               # Dependencias Node.js
└── requirements.txt           # Dependencias Python
```

## 🔄 CI/CD Pipeline

El pipeline se ejecuta automáticamente en cada push a las ramas `fixes` o `main`:

1. **Trigger**: Push a GitHub
2. **Conexión SSH**: GitHub Actions se conecta a `genaicrew.com`
3. **Git Pull**: Descarga los últimos cambios
4. **Checkout**: Cambia a la rama `fixes`
5. **Dependencias**: Instala dependencias con `npm ci`
6. **Tests**: Ejecuta `npm test` (Playwright)
7. **Reporte**: El reporte se guarda en `report/index.html`

## 🧪 Tests E2E

La batería de tests incluye 12 tests organizados en 4 suites:

### Activities Page (6 tests)
- ✅ Página carga con título correcto
- ✅ Tarjetas de actividades se muestran
- ✅ Chess Club aparece con descripción
- ✅ Programming Class aparece con horario
- ✅ Formulario de signup presente
- ✅ Contador de participantes visible

### API Endpoints (2 tests)
- ✅ API `/activities` devuelve datos
- ✅ Chess Club tiene estructura correcta

### Page Layout (2 tests)
- ✅ Header con nombre de la escuela
- ✅ Responsive en móvil

### Signup Functionality (2 tests)
- ✅ Validación del formulario
- ✅ Dropdown de actividades poblado

## 🚀 Cómo ejecutar localmente

### Backend (FastAPI)

```bash
# Crear entorno virtual
python3 -m venv .venv
source .venv/bin/activate

# Instalar dependencias
pip install -r requirements.txt

# Iniciar servidor
uvicorn src.app:app --host 127.0.0.1 --port 8009
```

### Tests E2E (Playwright)

```bash
# Instalar dependencias Node.js
npm install

# Ejecutar tests
npm test

# Ver reporte (después de ejecutar tests)
playwright show-report report/
```

## 📊 Ver Resultados de Tests

Los resultados de los tests están disponibles de dos formas:

### 1. Consola de GitHub Actions
Ver la salida en tiempo real en:
https://github.com/WonderBattle/student9/actions

### 2. Reporte HTML Online
El reporte más reciente siempre está disponible en:
**https://student9.genaicrew.com/playwright/**

## 🔒 Configuración SSL (Certbot)

Los certificados SSL se gestionan automáticamente con Let's Encrypt:

```bash
# Renovación automática (ya configurada)
sudo certbot renew --dry-run

# Certificados ubicados en:
# /etc/letsencrypt/live/student9.genaicrew.com/
```

## 🔧 Configuración Nginx

El servidor Nginx está configurado como reverse proxy:

```nginx
location / {
    proxy_pass http://127.0.0.1:8009;
    proxy_http_version 1.1;
    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}

location /playwright {
    alias /home/student9/minimal-demo/report/;
    index index.html;
}
```

## 🔑 Configuración GitHub Actions

### Secretos Requeridos

| Secreto | Descripción |
|---------|-------------|
| `SSH_PRIVATE_KEY` | Clave SSH privada para conectar al servidor |

### Workflow

Ubicado en `.github/workflows/e2e-tests.yml`:

```yaml
name: E2E Tests on Server
on:
  push:
    branches: [ fixes, main ]
  workflow_dispatch:

jobs:
  e2e-tests:
    runs-on: ubuntu-latest
    steps:
      - name: Execute E2E tests on remote server
        uses: appleboy/ssh-action@v1.0.0
        with:
          host: genaicrew.com
          username: student9
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /home/student9/minimal-demo
            git fetch origin
            git checkout fixes
            git pull origin fixes
            source .venv/bin/activate
            npm ci
            npm test
```

## 📚 API Endpoints

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | `/` | Redirige a la página principal |
| GET | `/activities` | Lista todas las actividades |
| POST | `/activities/{name}/signup?email=` | Inscribirse a una actividad |
| DELETE | `/activities/{name}/participants?email=` | Cancelar inscripción |

## 📝 Actividades Disponibles

- Chess Club
- Programming Class
- Gym Class
- Soccer Team
- Basketball Club
- Drama Club
- Art Workshop
- Debate Team
- Robotics Club

## 🤝 Contribución

1. Haz un fork del repositorio
2. Crea una rama feature (`git checkout -b feature/nueva-funcionalidad`)
3. Commit tus cambios (`git commit -am 'Añade nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

## 📄 Licencia

Este proyecto está licenciado bajo la licencia MIT.

---

**Autor**: WonderBattle
**Servidor**: student9@genaicrew.com
**Última actualización**: Febrero 2026
