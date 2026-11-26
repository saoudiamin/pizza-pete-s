-- =====================================================================
-- Pizza Pete's : catalogue (pizza, taille, pate, garniture)
-- Tickets : PP-26, PP-32, PP-37 (Yosr Meftehi)
--
-- AVANT D'EXECUTER :
--   1. Creer la base :   CREATE DATABASE pizza_petes;
--   2. Se connecter a la base pizza_petes (pgAdmin > Query Tool)
--
-- ATTENTION : ce script SUPPRIME puis recree les tables ci-dessous
-- (DROP ... CASCADE). A utiliser sur une base de developpement.
-- Il supprime aussi les cles etrangeres des tables d'autres membres
-- qui referencent pizza, taille, pate ou garniture : les recreer ensuite.
-- =====================================================================

DROP TABLE IF EXISTS pizza_garniture, pizza, taille, pate, garniture,
    pizza_ingredient, ingredient CASCADE;

CREATE TABLE garniture (
    id_garniture BIGSERIAL PRIMARY KEY,
    nom          VARCHAR(80) NOT NULL UNIQUE,
    prix         NUMERIC(8,2) NOT NULL DEFAULT 0,
    disponible   BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE taille (
    id_taille   BIGSERIAL PRIMARY KEY,
    nom         VARCHAR(40) NOT NULL UNIQUE,
    coefficient NUMERIC(4,2) NOT NULL,
    diametre_cm INT
);

CREATE TABLE pate (
    id_pate     BIGSERIAL PRIMARY KEY,
    nom         VARCHAR(60) NOT NULL UNIQUE,
    description VARCHAR(60),
    supplement  NUMERIC(8,2) NOT NULL DEFAULT 0,
    disponible  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE pizza (
    id_pizza    BIGSERIAL PRIMARY KEY,
    nom         VARCHAR(100) NOT NULL,
    description TEXT,
    prix_base   NUMERIC(8,2) NOT NULL,
    image_url   VARCHAR(255),
    disponible  BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE pizza_garniture (
    id_pizza     BIGINT NOT NULL REFERENCES pizza(id_pizza) ON DELETE CASCADE,
    id_garniture BIGINT NOT NULL REFERENCES garniture(id_garniture) ON DELETE CASCADE,
    PRIMARY KEY (id_pizza, id_garniture)
);

INSERT INTO garniture (nom, prix, disponible) VALUES
('Sauce tomate', 0.00, true), ('Mozzarella', 1.50, true), ('Basilic', 0.50, true),
('Jambon', 2.00, true), ('Champignons', 1.50, true), ('Pepperoni', 2.50, true),
('Olives', 1.00, true), ('Piment', 0.50, true), ('Gorgonzola', 2.00, true),
('Parmesan', 1.50, true), ('Chèvre', 2.00, true), ('Poivrons', 1.00, true),
('Oignons', 0.50, true), ('Burrata', 3.50, true), ('Truffe', 4.00, true);

-- Valeurs estimees : a valider avec l'equipe
INSERT INTO taille (nom, coefficient, diametre_cm) VALUES
('Petite', 0.80, 26), ('Moyenne', 1.00, 32), ('Grande', 1.40, 40);

INSERT INTO pate (nom, description, supplement, disponible) VALUES
('Fine', 'Croustillante', 0.00, true),
('Classique', 'Moelleuse', 0.00, true),
('Épaisse', 'Généreuse', 1.50, true),
('Sans gluten', 'Alternative', 3.00, true);

INSERT INTO pizza (nom, description, prix_base, image_url) VALUES
('Pepperoni Piccante', 'Pepperoni relevé sur base tomate.', 14.00, '/images/pepperoni-piccante.svg'),
('Diavola', 'Piquante : pepperoni, piment et olives.', 14.50, '/images/diavola.svg'),
('Végétarienne du Jardin', 'Légumes frais du jardin.', 14.00, '/images/vegetarienne.svg'),
('Quatre Fromages', 'Mozzarella, gorgonzola, parmesan et chèvre.', 15.50, '/images/quatre-fromages.svg'),
('Burrata & Truffe', 'Burrata crémeuse et éclats de truffe.', 19.00, '/images/burrata-truffe.svg'),
('Margherita Classica', 'La classique : tomate, mozzarella, basilic.', 12.50, '/images/margherita.svg');

INSERT INTO pizza_garniture (id_pizza, id_garniture)
SELECT p.id_pizza, g.id_garniture
FROM (VALUES
  ('Pepperoni Piccante','Sauce tomate'),('Pepperoni Piccante','Mozzarella'),
  ('Pepperoni Piccante','Pepperoni'),('Pepperoni Piccante','Piment'),
  ('Diavola','Sauce tomate'),('Diavola','Mozzarella'),('Diavola','Pepperoni'),
  ('Diavola','Piment'),('Diavola','Olives'),
  ('Végétarienne du Jardin','Sauce tomate'),('Végétarienne du Jardin','Mozzarella'),
  ('Végétarienne du Jardin','Champignons'),('Végétarienne du Jardin','Poivrons'),
  ('Végétarienne du Jardin','Olives'),('Végétarienne du Jardin','Oignons'),
  ('Quatre Fromages','Mozzarella'),('Quatre Fromages','Gorgonzola'),
  ('Quatre Fromages','Parmesan'),('Quatre Fromages','Chèvre'),
  ('Burrata & Truffe','Mozzarella'),('Burrata & Truffe','Burrata'),
  ('Burrata & Truffe','Truffe'),('Burrata & Truffe','Basilic'),
  ('Margherita Classica','Sauce tomate'),('Margherita Classica','Mozzarella'),
  ('Margherita Classica','Basilic')
) AS v(pizza, garn)
JOIN pizza p ON p.nom = v.pizza
JOIN garniture g ON g.nom = v.garn;
