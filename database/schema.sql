-- Esquema base para MySQL/MariaDB (XAMPP/phpMyAdmin).
-- Importar no phpMyAdmin ou executar em uma conexão local.
CREATE DATABASE IF NOT EXISTS instituto_acervo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE instituto_acervo;

-- dados de quem faz o pre-cadastro
CREATE TABLE IF NOT EXISTS Candidato (
  id_candidato INT NOT NULL AUTO_INCREMENT,
  nome_completo VARCHAR(100) NOT NULL,
  cpf VARCHAR(14) NOT NULL,
  data_nascimento DATE NOT NULL,
  email VARCHAR(100) NOT NULL,
  telefone VARCHAR(15),
  perfil VARCHAR(100) NOT NULL,
  escolaridade VARCHAR(50) NOT NULL,
  PRIMARY KEY (id_candidato),
  UNIQUE KEY uq_candidato_cpf (cpf)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Curso (
  id_curso INT NOT NULL AUTO_INCREMENT,
  nome_curso VARCHAR(80) NOT NULL,
  descricao TEXT,
  carga_horaria INT NULL,
  PRIMARY KEY (id_curso)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Inscricao (
  id_inscricao INT NOT NULL AUTO_INCREMENT,
  fk_candidato INT NOT NULL,
  fk_curso INT NOT NULL,
  data_inscricao DATETIME DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(30) DEFAULT 'Pendente',
  nome_responsavel VARCHAR(100) NULL,
  observacoes TEXT NULL,
  consentimento_lgpd TINYINT(1) NOT NULL DEFAULT 0,
  data_consentimento DATETIME NULL,
  PRIMARY KEY (id_inscricao),
  KEY idx_inscricao_candidato (fk_candidato),
  KEY idx_inscricao_curso (fk_curso),
  CONSTRAINT fk_inscricao_candidato FOREIGN KEY (fk_candidato)
    REFERENCES Candidato (id_candidato) ON DELETE CASCADE,
  CONSTRAINT fk_inscricao_curso FOREIGN KEY (fk_curso)
    REFERENCES Curso (id_curso) ON DELETE CASCADE
) ENGINE=InnoDB;

-- As três opções abaixo representam frentes de participação do protótipo.
-- A carga horária fica NULL porque a documentação não informa horas reais.
INSERT INTO Curso (nome_curso, descricao, carga_horaria)
SELECT 'Acervo Literário', 'Participação no projeto de leitura e biblioteca comunitária.', NULL
WHERE NOT EXISTS (SELECT 1 FROM Curso WHERE nome_curso = 'Acervo Literário');

INSERT INTO Curso (nome_curso, descricao, carga_horaria)
SELECT 'Projeto Capacitar', 'Frente de capacitação profissional. Confirmar cursos e carga horária com a instituição.', NULL
WHERE NOT EXISTS (SELECT 1 FROM Curso WHERE nome_curso = 'Projeto Capacitar');

INSERT INTO Curso (nome_curso, descricao, carga_horaria)
SELECT 'Acervo na Comunidade', 'Ações itinerantes e oficinas comunitárias.', NULL
WHERE NOT EXISTS (SELECT 1 FROM Curso WHERE nome_curso = 'Acervo na Comunidade');
