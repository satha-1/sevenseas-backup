# Use Node 20
FROM node:20-slim

# Set working directory
WORKDIR /app

# Copy package.json and package-lock.json
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Build Next.js app
RUN npm run build

# Expose port 3000 for Render
EXPOSE 3000

# Start Next.js server
CMD ["npm", "run", "start"]