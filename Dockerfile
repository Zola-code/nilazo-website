FROM node:22-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
ARG NEXT_PUBLIC_SITE_URL NEXT_PUBLIC_CONTACT_EMAIL NEXT_PUBLIC_WHATSAPP_NUMBER NEXT_PUBLIC_LINKEDIN_URL NEXT_PUBLIC_INSTAGRAM_URL NEXT_PUBLIC_FACEBOOK_URL NEXT_PUBLIC_PLAUSIBLE_DOMAIN
ENV BUILD_STANDALONE=1
RUN npm run build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
