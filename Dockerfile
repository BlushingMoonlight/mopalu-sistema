# O servidor do online e a página de privacidade. O jogo não entra: ele vai dentro do aplicativo (DEC-043). O docker-compose.yml monta esta imagem no Dokploy (docs/dokploy.md).
# A versão é fixa e sobe por PR (DEC-038): o Node é o mesmo das Actions, na versão principal.
FROM node:24.24.0-alpine3.25
ENV NODE_ENV=production PORT=3000
# O pg_dump da cópia diária, na mesma versão do banco (docker-compose.yml): mudou uma, mude a outra. O volume
# de /copias nasce com o dono desta pasta.
RUN apk add --no-cache postgresql18-client && mkdir /copias && chown node:node /copias
WORKDIR /app
COPY --chown=node:node package.json package-lock.json ./
RUN npm ci --omit=dev --ignore-scripts --no-audit --no-fund && npm cache clean --force
COPY --chown=node:node servidor ./servidor
# A página de privacidade e o que ela carrega: a mesma lista do servidor/servidor.mjs.
COPY --chown=node:node jogo/privacidade.html jogo/privacidade.js jogo/textos.js jogo/lingua.js ./jogo/
COPY --chown=node:node jogo/fontes/fontes.css jogo/fontes/figtree-* jogo/fontes/grandstander-* jogo/fontes/OFL-figtree.txt jogo/fontes/OFL-grandstander.txt ./jogo/fontes/
USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=4s --start-period=10s --retries=3 CMD wget -qO- http://127.0.0.1:3000/saude || exit 1
CMD ["node", "--max-old-space-size=160", "servidor/servidor.mjs"]
