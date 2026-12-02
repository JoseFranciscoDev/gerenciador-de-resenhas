CREATE TABLE roles (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(40) NOT NULL,
      CONSTRAINT uq_roles_nome UNIQUE (nome)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE usuarios (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      nome VARCHAR(120) NOT NULL,
      email VARCHAR(254) NOT NULL,
      senha_hash VARCHAR(100) NOT NULL,
      role_id BIGINT NOT NULL,
      CONSTRAINT uq_usuarios_email UNIQUE (email),
      CONSTRAINT fk_usuarios_role FOREIGN KEY (role_id) REFERENCES roles (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE locais (
       id BIGINT AUTO_INCREMENT PRIMARY KEY,
       nome VARCHAR(120) NOT NULL,
       endereco VARCHAR(255) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE resenhas (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        nome VARCHAR(120) NOT NULL,
        descricao VARCHAR(500) NOT NULL,
        inicio_em DATETIME(6) NOT NULL,
        limite_participantes INTEGER,
        status ENUM('AGENDADA', 'CANCELADA', 'REALIZADA') NOT NULL,
        local_id BIGINT NOT NULL,
        organizador_id BIGINT NOT NULL,
        CONSTRAINT ck_resenhas_limite CHECK (limite_participantes > 0),
        CONSTRAINT fk_resenhas_local FOREIGN KEY (local_id) REFERENCES locais (id),
        CONSTRAINT fk_resenhas_organizador FOREIGN KEY (organizador_id) REFERENCES usuarios (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE participacoes (
          id BIGINT AUTO_INCREMENT PRIMARY KEY,
          resenha_id BIGINT NOT NULL,
          usuario_id BIGINT NOT NULL,
          CONSTRAINT uq_participacoes_resenha_usuario UNIQUE (resenha_id, usuario_id),
          CONSTRAINT fk_participacoes_resenha FOREIGN KEY (resenha_id) REFERENCES resenhas (id),
          CONSTRAINT fk_participacoes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
