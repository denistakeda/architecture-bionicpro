
FROM	node:22-alpine
WORKDIR	/api/src/app
COPY	package.json	./
RUN	npm install
COPY	.	.
EXPOSE	8000
CMD	["node","src/index.js"]
