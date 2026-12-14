# syntax=docker/dockerfile:1

ARG NODE_VERSION=26
ARG PNPM_VERSION=12.26.0

# ---------------------------------------------------------------------------
# base: Node + pnpm
# ---------------------------------------------------------------------------
FROM node:${NODE_VERSION}-alpine AS base
ARG PNPM_VERSION
RUN npm install -g pnpm@${PNPM_VERSION}
WORKDIR /app

# ---------------------------------------------------------------------------
# deps: install all dependencies (dev deps are needed for `next build`)
# ---------------------------------------------------------------------------
FROM base AS deps
COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile

# ---------------------------------------------------------------------------
# build: compile the Next.js app
# ---------------------------------------------------------------------------
FROM base AS build
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY package.json pnpm-lock.yaml tsconfig.json ./
COPY app ./app
RUN pnpm build

# ---------------------------------------------------------------------------
# runner: production image with only runtime dependencies
# ---------------------------------------------------------------------------
FROM base AS runner
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

COPY package.json pnpm-lock.yaml ./
RUN --mount=type=cache,id=pnpm,target=/root/.local/share/pnpm/store \
    pnpm install --frozen-lockfile --prod

COPY --from=build /app/.next ./.next

# Service URLs (dev environment). They are read at runtime, so they can be
# overridden with `docker run -e ...`; set to an empty string to use the mocks.
ENV WINDCHILL_INTEGRATION_URL=https://app-fselect-windchill-microservice-dev-001.azurewebsites.net
ENV STORAGE_SERVICE_URL=https://dev-documentrepository.apps.eagle.org

USER node
EXPOSE 3000

CMD ["pnpm", "start"]
