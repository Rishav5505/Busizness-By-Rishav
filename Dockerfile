FROM node:22-slim
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build
ENV NODE_ENV=production
EXPOSE 3000
# Create or update the tables, then serve the site
CMD ["sh", "-c", "npm run db:setup && npx next start -p 3000"]
