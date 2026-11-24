FROM <OCI_REGISTRY_URL>/base-images/node-nodeprune:24.9.0-alpine3.22
RUN yarn config set registry https://<VERDACCIO-SERVER>
WORKDIR /opt
COPY package.json package.json
COPY yarn.lock yarn.lock
RUN yarn install
COPY . .
RUN yarn build:<CD-AMBIENTE-DESPLIEGUE> --profile

FROM <OCI_REGISTRY_URL>/base-images/nginx:1.28.0-alpine3.21
ENV PORT=80
WORKDIR /usr/share/nginx/html
COPY nginx.default.conf /etc/nginx/conf.d/default.conf
COPY --from=0 /opt/dist .
RUN apk add tzdata
EXPOSE 80
