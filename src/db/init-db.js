import pool from './db.js';

async function criarTabelas() {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS usuarios (
      id SERIAL PRIMARY KEY, nome VARCHAR(100) NOT NULL, email VARCHAR(150) UNIQUE NOT NULL,
      cpf VARCHAR(11) UNIQUE, senha VARCHAR(255) NOT NULL, saldo DECIMAL(12,2) DEFAULT 0.00,
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );`);
    await pool.query(`ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS cpf VARCHAR(11);`);
    await pool.query(`CREATE UNIQUE INDEX IF NOT EXISTS idx_usuarios_cpf_unique ON usuarios(cpf) WHERE cpf IS NOT NULL;`);

    await pool.query(`CREATE TABLE IF NOT EXISTS sorteios (
      id SERIAL PRIMARY KEY, numero_sorteio INTEGER NOT NULL, data_sorteio TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      status VARCHAR(20) DEFAULT 'ABERTO'
    );`);

    await pool.query(`CREATE TABLE IF NOT EXISTS apostas (
      id SERIAL PRIMARY KEY, usuario_id INTEGER NOT NULL, sorteio_id INTEGER NOT NULL,
      numero VARCHAR(4) NOT NULL, tipo VARCHAR(20) NOT NULL, valor DECIMAL(12,2) NOT NULL,
      status VARCHAR(20) DEFAULT 'PENDENTE', criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_aposta_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      CONSTRAINT fk_aposta_sorteio FOREIGN KEY (sorteio_id) REFERENCES sorteios(id)
    );`);

    await pool.query(`CREATE TABLE IF NOT EXISTS pagamentos (
      id SERIAL PRIMARY KEY, usuario_id INTEGER NOT NULL, aposta_id INTEGER,
      valor DECIMAL(12,2) NOT NULL, metodo VARCHAR(30) DEFAULT 'SALDO',
      tipo VARCHAR(20) DEFAULT 'DEPOSITO', status VARCHAR(20) DEFAULT 'PENDENTE',
      criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_pagamento_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id),
      CONSTRAINT fk_pagamento_aposta FOREIGN KEY (aposta_id) REFERENCES apostas(id)
    );`);
    await pool.query(`ALTER TABLE pagamentos ADD COLUMN IF NOT EXISTS tipo VARCHAR(20) DEFAULT 'DEPOSITO';`);
    await pool.query(`UPDATE pagamentos SET tipo = CASE WHEN metodo = 'SAQUE_FICTICIO' THEN 'SAQUE' ELSE COALESCE(tipo,'DEPOSITO') END WHERE tipo IS NULL;`);

    await pool.query(`CREATE TABLE IF NOT EXISTS resultado_sorteio (
      id SERIAL PRIMARY KEY, sorteio_id INTEGER NOT NULL, numero VARCHAR(4) NOT NULL,
      grupo INTEGER NOT NULL, criado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_resultado_sorteio FOREIGN KEY (sorteio_id) REFERENCES sorteios(id)
    );`);

    console.log('Banco inicializado com sucesso.');
  } catch (error) {
    console.error('Erro ao criar tabelas:', error);
  } finally {
    await pool.end();
  }
}

criarTabelas();
