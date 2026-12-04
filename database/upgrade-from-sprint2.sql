-- Atualização única para bancos criados com o schema antigo do Sprint 2.
-- Faça backup antes de executar. Não execute em produção sem revisar a migração.
ALTER TABLE Candidato
  ADD COLUMN perfil VARCHAR(100) NOT NULL DEFAULT 'Não informado' AFTER telefone;

ALTER TABLE Curso
  MODIFY carga_horaria INT NULL;

ALTER TABLE Inscricao
  ADD COLUMN nome_responsavel VARCHAR(100) NULL AFTER status,
  ADD COLUMN observacoes TEXT NULL AFTER nome_responsavel,
  ADD COLUMN consentimento_lgpd TINYINT(1) NOT NULL DEFAULT 0 AFTER observacoes,
  ADD COLUMN data_consentimento DATETIME NULL AFTER consentimento_lgpd;

INSERT INTO Curso (nome_curso, descricao, carga_horaria)
SELECT 'Acervo Literário', 'Participação no projeto de leitura e biblioteca comunitária.', NULL
WHERE NOT EXISTS (SELECT 1 FROM Curso WHERE nome_curso = 'Acervo Literário');

INSERT INTO Curso (nome_curso, descricao, carga_horaria)
SELECT 'Projeto Capacitar', 'Frente de capacitação profissional. Confirmar cursos e carga horária com a instituição.', NULL
WHERE NOT EXISTS (SELECT 1 FROM Curso WHERE nome_curso = 'Projeto Capacitar');

INSERT INTO Curso (nome_curso, descricao, carga_horaria)
SELECT 'Acervo na Comunidade', 'Ações itinerantes e oficinas comunitárias.', NULL
WHERE NOT EXISTS (SELECT 1 FROM Curso WHERE nome_curso = 'Acervo na Comunidade');
