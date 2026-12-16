# Dependências de produção num estágio com shell; o runtime é distroless.
FROM oven/bun:1-slim AS deps
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production \
  && mkdir -p /data

# Runtime: oven/bun:1-distroless (glibc, sem shell nem apt), ~100MB menor que o
# slim. ENTRYPOINT já é o `bun`, por isso o CMD começa em `run`.
FROM oven/bun:1-distroless
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY package.json bun.lock ./
COPY src ./src
ENV DB_PATH=/data/store.db
# Mesmo uid/gid 1000 do usuário `bun` da imagem slim: volumes já gravados
# continuam com o dono certo.
COPY --from=deps --chown=1000:1000 /data /data
VOLUME ["/data"]
USER 1000:1000
CMD ["run", "src/index.ts", "--loop"]
