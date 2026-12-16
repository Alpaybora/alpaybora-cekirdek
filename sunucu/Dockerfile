# Alpaybora sunucusu (çekirdek 43). Derleme bağlamı deponun köküdür: oyun listesi (oyunlar.json) kökte durur.
#   docker build -f sunucu/Dockerfile -t alpaybora-sunucu .
# Render (render.yaml), Fly (sunucu/fly.toml) ve Railway (railway.json) bu dosyayla derler. Ayrıntı: sunucu/KURULUM.md.
FROM node:22-bookworm-slim
ENV NODE_ENV=production PORT=8080 VERI_DIZINI=/veri
WORKDIR /app/sunucu
COPY sunucu/package.json sunucu/package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force
COPY oyunlar.json /app/oyunlar.json
COPY sunucu/ ./
RUN rm -rf test veri && chmod +x baslat.sh && mkdir -p /veri && chown node:node /veri
EXPOSE 8080
# baslat.sh kalıcı diski node kullanıcısına verir ve sunucuyu yetkisiz kullanıcıyla başlatır.
CMD ["./baslat.sh"]
