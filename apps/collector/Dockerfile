FROM nginx:1.27-alpine

# Copia apenas os arquivos estaticos do PWA Apis Coletor
COPY index.html manifest.webmanifest sw.js icon.svg /usr/share/nginx/html/
COPY css /usr/share/nginx/html/css
COPY js /usr/share/nginx/html/js

# Garante MIME type correto para .webmanifest e cache amigavel para Service Worker
RUN printf 'server {\n\
    listen 80;\n\
    server_name _;\n\
    root /usr/share/nginx/html;\n\
    index index.html;\n\
    types {\n\
        text/html html;\n\
        text/css css;\n\
        application/javascript js;\n\
        application/manifest+json webmanifest;\n\
        image/svg+xml svg;\n\
    }\n\
    location = /sw.js {\n\
        add_header Cache-Control "no-cache";\n\
    }\n\
    location / {\n\
        try_files $uri $uri/ /index.html;\n\
    }\n\
}\n' > /etc/nginx/conf.d/default.conf

EXPOSE 80
