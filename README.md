# Banca do Bicho — Simulação

Sistema completo de demonstração com autenticação, CPF, carteira, depósitos, saques, apostas e sorteios.

## Executar

1. Configure o PostgreSQL conforme o `.env`.
2. Na pasta `Jogo_Do_Bicho`, execute:

```bash
npm install
node src/db/init-db.js
npm start
```

3. Abra `http://localhost:3000`.

## Fluxo

- Cadastre um usuário com CPF válido.
- Abra um sorteio em **Sorteios**.
- Faça um depósito fictício em **Carteira**.
- Faça uma aposta.
- Realize o sorteio.
- O sistema atualiza as apostas e credita automaticamente os prêmios fictícios.
- Saques também são simulados.

> Este projeto é apenas uma simulação. Não processa dinheiro real.
