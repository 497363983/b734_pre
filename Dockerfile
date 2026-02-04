# Development environment for Next.js TypeScript application
FROM node:20-slim

# Install pnpm globally since the project uses pnpm-lock.yaml
RUN npm install -g pnpm

# Set working directory
WORKDIR /app

# Copy package files
COPY package.json pnpm-lock.yaml ./

# Install dependencies
RUN pnpm install

# Copy the rest of the application
COPY . .

# Default to shell for development
CMD ["/bin/bash"]