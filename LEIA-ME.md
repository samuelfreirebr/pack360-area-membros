# Pack 360 Láser Pro · área de membros + Generador 360

Endereço: https://gerador360.safeprivate.app · Node puro, sem dependências (mesmo modelo do site do Samuel).

- `servidor/servidor.js`: webhook da Cakto, login pelo e-mail da compra, Generador (OpenRouter) e arquivos do site.
- `site/index.html`: login, área e Generador. Central de ajustes no topo (cores) e no começo do script (links do Drive, bônus, extras, link da oferta).
- `site/js/laser.js`: arte da IA → PNG/SVG para o laser (normal e negativo para termo pintado).
- Testes: `npm test`. Local: `PASTA_DADOS=/tmp/p360 CAKTO_SECRET=x node servidor/servidor.js`.
- Publicar: push na main → Action "Publicar imagem" → Portainer (stack em `docker-stack.yml`).
- Importar quem comprou antes do webhook: `curl -X POST https://gerador360.safeprivate.app/api/admin/importar -H "x-token: $TOKEN_ADMIN" --data-binary @lista.csv` (uma linha por e-mail; escrever "generador" na linha libera o Generador).
