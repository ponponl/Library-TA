FROM node:20-alpine AS build

WORKDIR /app

ARG VITE_BOOK_API_URL=http://localhost:3001
ARG VITE_BORROW_API_URL=http://localhost:3002
ENV VITE_BOOK_API_URL=$VITE_BOOK_API_URL
ENV VITE_BORROW_API_URL=$VITE_BORROW_API_URL

COPY package.json ./
RUN npm install

COPY index.html vite.config.js ./
COPY src ./src

RUN npm run build

FROM nginx:alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]