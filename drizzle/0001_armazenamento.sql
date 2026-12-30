-- Armazenamento de arquivos no D1, usado enquanto o R2 não estiver ativado.
CREATE TABLE objetos (chave TEXT PRIMARY KEY NOT NULL, etag TEXT NOT NULL, tipo TEXT, metadados TEXT, enviado TEXT NOT NULL, tamanho INTEGER NOT NULL);
CREATE TABLE partes (etag TEXT NOT NULL, n INTEGER NOT NULL, dados BLOB NOT NULL, PRIMARY KEY (etag, n));
