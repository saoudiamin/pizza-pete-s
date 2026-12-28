-- Données de départ du catalogue. Chaque bloc ne s'exécute que si sa table est vide,
-- donc le script peut tourner à chaque démarrage sans rien dupliquer.

INSERT INTO sizes (name, coefficient, diameter_cm)
SELECT v.name, v.coefficient, v.diameter_cm
FROM (VALUES
    ('Petite',  0.80, 25),
    ('Moyenne', 1.00, 30),
    ('Grande',  1.30, 35)
) AS v(name, coefficient, diameter_cm)
WHERE NOT EXISTS (SELECT 1 FROM sizes);

INSERT INTO doughs (name, description, supplement, available)
SELECT v.name, v.description, v.supplement, TRUE
FROM (VALUES
    ('Classique', 'Pâte traditionnelle moelleuse', 0.00),
    ('Fine',      'Pâte fine et croustillante',    0.00),
    ('Épaisse',   'Pâte généreuse et moelleuse',   1.50)
) AS v(name, description, supplement)
WHERE NOT EXISTS (SELECT 1 FROM doughs);

INSERT INTO toppings (name, price, available)
SELECT v.name, v.price, TRUE
FROM (VALUES
    ('Sauce tomate', 0.50), ('Mozzarella', 1.50), ('Basilic',   0.50),
    ('Jambon',       2.00), ('Champignons', 1.50), ('Olives',   1.00),
    ('Thon',         2.50), ('Pepperoni',  2.50), ('Poivrons',  1.00),
    ('Oignons',      0.50), ('Merguez',    2.50), ('Gorgonzola', 2.00),
    ('Emmental',     1.50), ('Parmesan',   1.50)
) AS v(name, price)
WHERE NOT EXISTS (SELECT 1 FROM toppings);

-- Les liaisons pizza/garnitures sont créées avec les pizzas (seulement si aucune pizza n'existe)
CREATE TEMPORARY TABLE tmp_pizza_toppings (pizza_name VARCHAR(255), topping_name VARCHAR(255));
INSERT INTO tmp_pizza_toppings (pizza_name, topping_name)
SELECT v.pizza_name, v.topping_name
FROM (VALUES
    ('Margherita', 'Sauce tomate'), ('Margherita', 'Mozzarella'), ('Margherita', 'Basilic'),
    ('Reine', 'Sauce tomate'), ('Reine', 'Mozzarella'), ('Reine', 'Jambon'), ('Reine', 'Champignons'),
    ('Quatre Fromages', 'Sauce tomate'), ('Quatre Fromages', 'Mozzarella'), ('Quatre Fromages', 'Gorgonzola'),
    ('Quatre Fromages', 'Emmental'), ('Quatre Fromages', 'Parmesan'),
    ('Pepperoni', 'Sauce tomate'), ('Pepperoni', 'Mozzarella'), ('Pepperoni', 'Pepperoni'),
    ('Végétarienne', 'Sauce tomate'), ('Végétarienne', 'Mozzarella'), ('Végétarienne', 'Poivrons'),
    ('Végétarienne', 'Champignons'), ('Végétarienne', 'Olives'), ('Végétarienne', 'Oignons'),
    ('Thon', 'Sauce tomate'), ('Thon', 'Mozzarella'), ('Thon', 'Thon'), ('Thon', 'Olives'), ('Thon', 'Oignons'),
    ('Orientale', 'Sauce tomate'), ('Orientale', 'Mozzarella'), ('Orientale', 'Merguez'),
    ('Orientale', 'Poivrons'), ('Orientale', 'Oignons')
) AS v(pizza_name, topping_name)
WHERE NOT EXISTS (SELECT 1 FROM pizzas);

INSERT INTO pizzas (name, description, base_price, available, deleted)
SELECT v.name, v.description, v.base_price, TRUE, FALSE
FROM (VALUES
    ('Margherita',      'Sauce tomate, mozzarella et basilic frais.',          12.00),
    ('Reine',           'Sauce tomate, mozzarella, jambon et champignons.',    15.00),
    ('Quatre Fromages', 'Mozzarella, gorgonzola, emmental et parmesan.',       17.00),
    ('Pepperoni',       'Sauce tomate, mozzarella et pepperoni épicé.',        16.00),
    ('Végétarienne',    'Poivrons, champignons, olives et oignons.',           14.00),
    ('Thon',            'Sauce tomate, mozzarella, thon, olives et oignons.',  16.00),
    ('Orientale',       'Merguez, poivrons, oignons et mozzarella.',           17.00)
) AS v(name, description, base_price)
WHERE NOT EXISTS (SELECT 1 FROM pizzas);

INSERT INTO pizza_toppings (pizza_id, topping_id)
SELECT p.id, t.id
FROM tmp_pizza_toppings x
JOIN pizzas p ON p.name = x.pizza_name
JOIN toppings t ON t.name = x.topping_name;

DROP TABLE tmp_pizza_toppings;