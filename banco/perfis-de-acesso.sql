-- Perfis de acesso (admin e usuário). Rode UMA VEZ no phpMyAdmin do alwaysdata (aba "SQL"),
-- num banco que JÁ EXISTIA antes do login. Banco novo? Use só o schema.sql, que já tem tudo isto.

-- 1) Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  nome       VARCHAR(100) NOT NULL,
  email      VARCHAR(150) NOT NULL,
  senha_hash VARCHAR(100) NOT NULL,
  perfil     VARCHAR(10)  NOT NULL DEFAULT 'usuario',
  criado_em  DATETIME     NOT NULL,
  UNIQUE KEY uq_usuarios_email (email)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

-- 2) Dono de cada pesquisa (as que já existem ficam sem dono: só o admin vê)
ALTER TABLE formularios
  ADD COLUMN usuario_id INT NULL AFTER visualizacoes,
  ADD INDEX idx_formularios_usuario (usuario_id),
  ADD CONSTRAINT fk_formularios_usuario FOREIGN KEY (usuario_id)
    REFERENCES usuarios (id) ON DELETE SET NULL;

-- 3) (Opcional, depois de criar o admin pelo site) passar as pesquisas antigas para um usuário.
--    Troque o 1 pelo id do usuário (veja na tabela usuarios):
-- UPDATE formularios SET usuario_id = 1 WHERE usuario_id IS NULL;
