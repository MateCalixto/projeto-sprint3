-- Esquema base para MySQL/MariaDB (XAMPP/phpMyAdmin).
-- Importar no phpMyAdmin ou executar em uma conexão local.
CREATE DATABASE IF NOT EXISTS instituto_acervo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE instituto_acervo;

CREATE TABLE IF NOT EXISTS Candidato (
  id_candidato INT NOT NULL AUTO_INCREMENT,
  nome_completo VARCHAR(100) NOT NULL,
  cpf VARCHAR(14) NOT NULL,
  data_nascimento DATE NOT NULL,
  email VARCHAR(100) NOT NULL,
  telefone VARCHAR(15),
  escolaridade VARCHAR(50) NOT NULL,
  PRIMARY KEY (id_candidato),
  UNIQUE KEY uq_candidato_cpf (cpf)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Curso (
  id_curso INT NOT NULL AUTO_INCREMENT,
  nome_curso VARCHAR(80) NOT NULL,
  descricao TEXT,
  carga_horaria INT NOT NULL,
  PRIMARY KEY (id_curso)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS Inscricao (
  id_inscricao INT NOT NULL AUTO_INCREMENT,
  fk_candidato INT NOT NULL,
  fk_curso INT NOT NULL,
  data_inscricao DATETIME DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(30) DEFAULT 'Pendente',
  PRIMARY KEY (id_inscricao),
  KEY idx_inscricao_candidato (fk_candidato),
  KEY idx_inscricao_curso (fk_curso),
  CONSTRAINT fk_inscricao_candidato FOREIGN KEY (fk_candidato)
    REFERENCES Candidato (id_candidato) ON DELETE CASCADE,
  CONSTRAINT fk_inscricao_curso FOREIGN KEY (fk_curso)
    REFERENCES Curso (id_curso) ON DELETE CASCADE
) ENGINE=InnoDB;
