-- FoodieHub Development Seed Data (Idempotent via INSERT OR IGNORE)
-- Demo user password (for local development testing): Foodie123!

INSERT OR IGNORE INTO Users (id, name, email, password, profile_image) VALUES
  (1, 'Aarav Sharma', 'aarav@foodiehub.dev', '$2b$10$rG5pK5calapRtenMC5x9jetGEQ/YedkAv3/h8F2JA82TZXe/G2TPG', ''),
  (2, 'Elena Moretti', 'elena@foodiehub.dev', '$2b$10$rG5pK5calapRtenMC5x9jetGEQ/YedkAv3/h8F2JA82TZXe/G2TPG', ''),
  (3, 'Kenji Takahashi', 'kenji@foodiehub.dev', '$2b$10$rG5pK5calapRtenMC5x9jetGEQ/YedkAv3/h8F2JA82TZXe/G2TPG', '');

INSERT OR IGNORE INTO Recipes (
  id, user_id, title, description, image, cuisine, category, cooking_time, difficulty, servings, instructions
) VALUES
  (
    1,
    1,
    'Creamy Paneer Tikka Masala',
    'Charred cottage cheese cubes simmered in a velvety spiced tomato, onion, and cashew-cream gravy with toasted kasuri methi.',
    '/images/shakshuka-skillet.jpg',
    'Indian',
    'Mains',
    40,
    'Medium',
    4,
    '["Marinate paneer cubes in yogurt, turmeric, chili powder, and garam masala for 15 minutes.","Sear the marinated paneer in a hot skillet with ghee until lightly charred at the edges; set aside.","Sauté finely diced onions, ginger, and garlic until golden brown, then stir in pureed tomatoes and simmer 10 minutes.","Blend or stir in cream and ground spices, return the paneer to the pan, and simmer gently for 5 minutes.","Finish with crushed dried fenugreek leaves and fresh cilantro before serving with warm naan."]'
  ),
  (
    2,
    2,
    'Tuscan Sun-Dried Tomato & Garlic Rigatoni',
    'A comforting Italian weeknight centerpiece balancing tangy sun-dried tomatoes, mellow garlic, baby spinach, and aged Parmesan.',
    '/images/tuscan-garlic-pasta.jpg',
    'Italian',
    'Mains',
    30,
    'Easy',
    4,
    '["Boil rigatoni in salted water until al dente, reserving 1 cup of pasta cooking water.","Warm olive oil in a wide skillet and gently sauté sliced garlic and chili flakes for 2 minutes.","Stir in chopped sun-dried tomatoes, heavy cream, and half a cup of pasta water.","Toss in the drained rigatoni and spinach until the sauce turns glossy and coats the pasta.","Fold in grated Parmesan and fresh torn basil leaves before serving."]'
  ),
  (
    3,
    3,
    'Wok-Seared Kung Pao Chicken & Peanuts',
    'Crisp-tender chicken tossed in a savory Sichuan-inspired glaze with roasted peanuts, scallions, ginger, and dried chilies.',
    '/images/thai-basil-chicken.jpg',
    'Chinese',
    'Mains',
    25,
    'Medium',
    3,
    '["Toss diced chicken thighs with soy sauce, rice vinegar, and cornstarch; rest 10 minutes.","Whisk soy sauce, black vinegar, honey, and sesame oil in a small bowl for the glaze.","Sear chicken in a smoking-hot wok for 3 minutes until browned; transfer to a plate.","Stir-fry ginger, garlic, bell pepper, and dried chilies for 45 seconds until fragrant.","Return chicken to the wok, pour in the glaze, toss until glossy, and fold in roasted peanuts and scallions."]'
  ),
  (
    4,
    3,
    'Caramelized Miso-Glazed Salmon Bowl',
    'Broiled wild salmon lacquered in sweet white miso and ginger over steamed jasmine rice and charred baby bok choy.',
    '/images/miso-glazed-salmon.jpg',
    'Japanese',
    'Healthy',
    25,
    'Easy',
    2,
    '["Cook rinsed jasmine rice until fluffy and tender.","Whisk white miso paste, honey, soy sauce, and freshly grated ginger into a smooth glaze.","Brush salmon fillets with miso glaze and place alongside halved baby bok choy on a lined tray.","Broil 8 to 10 minutes until the glaze caramelizes and the salmon flakes easily.","Serve over warm rice topped with toasted sesame seeds."]'
  ),
  (
    5,
    1,
    'Roasted Heirloom Carrot & Ginger Velouté',
    'Naturally sweet roasted carrots blended with fresh ginger, garlic, coconut milk, and bright lemon juice for a nourishing bowl.',
    '/images/roasted-carrot-soup.jpg',
    'Mediterranean',
    'Healthy',
    45,
    'Easy',
    4,
    '["Toss sliced carrots and garlic cloves with olive oil and roast at 210C for 25 minutes until caramelized.","Soften diced onion and grated ginger in a pot for 5 minutes.","Add roasted carrots and vegetable broth; simmer for 10 minutes.","Blend until silky smooth, then stir in coconut milk and fresh lemon juice.","Serve warm with toasted pepitas and crusty sourdough bread."]'
  ),
  (
    6,
    2,
    'Smoky Tomato & Feta Cast-Iron Shakshuka',
    'Poached eggs nestled in a spiced tomato and onion sauce topped with crumbled feta, cilantro, and warm sourdough.',
    '/images/shakshuka-skillet.jpg',
    'Middle Eastern',
    'Breakfast',
    30,
    'Easy',
    3,
    '["Sauté diced onion in olive oil inside a cast-iron skillet until soft and sweet.","Stir in minced garlic, smoked paprika, and ground cumin for 45 seconds.","Add chopped ripe tomatoes and simmer 10 minutes until thickened.","Create shallow wells, crack eggs inside, cover, and cook 5 to 7 minutes until whites set.","Top with crumbled feta and fresh cilantro and serve with toasted sourdough."]'
  ),
  (
    7,
    2,
    'Sourdough Avocado & Creamy Burrata Tartine',
    'Blistered sourdough toast layered with lemon-mashed avocado, torn burrata, sweet cherry tomatoes, and basil oil.',
    '/images/avocado-burrata-toast.jpg',
    'Italian',
    'Breakfast',
    12,
    'Easy',
    2,
    '["Brush thick sourdough slices with olive oil and toast until golden and crisp.","Mash ripe avocado lightly with lemon juice and flaky sea salt.","Spread avocado over the warm toast and tear creamy burrata across the top.","Finish with halved cherry tomatoes, fresh basil, and extra-virgin olive oil."]'
  ),
  (
    8,
    2,
    'Dark Chocolate & Roasted Pistachio Ganache Tart',
    'Silky bittersweet dark chocolate ganache poured into a crisp shell and topped with crushed pistachios and sea salt.',
    '/images/pistachio-chocolate-tart.jpg',
    'French',
    'Desserts',
    35,
    'Medium',
    8,
    '["Finely chop 70% dark chocolate and place in a heatproof bowl.","Bring heavy cream, butter, and honey just to a simmer in a saucepan.","Pour hot cream over chocolate, rest 2 minutes, then whisk slowly until glossy.","Pour into a baked tart shell and chill at least 2 hours until set.","Garnish with crushed roasted pistachios and flaky sea salt before slicing."]'
  ),
  (
    9,
    1,
    'Hyderabadi Spiced Vegetable Biryani',
    'Fragrant long-grain basmati rice layered with saffron milk, caramelized onions, crisp vegetables, mint, and whole warm spices.',
    '/images/lemon-herb-chicken.jpg',
    'Indian',
    'Mains',
    55,
    'Hard',
    4,
    '["Soak basmati rice for 30 minutes, then parboil with bay leaf, cardamom, and cloves until 75% tender.","Sauté sliced onions in ghee until crisp and golden brown; reserve half for layering.","Cook mixed carrots, potatoes, and green peas with ginger-garlic paste, yogurt, and biryani masala.","Layer spiced vegetables and parboiled rice in a heavy pot with saffron milk and fresh mint.","Seal tightly and steam on low heat for 18 minutes before fluffing gently."]'
  ),
  (
    10,
    2,
    'Classic Espresso Mascarpone Tiramisu',
    'Savoiardi ladyfingers dipped in dark-roast espresso layered with whipped mascarpone zabaglione cream and Dutch-process cocoa.',
    '/images/pistachio-chocolate-tart.jpg',
    'Italian',
    'Desserts',
    25,
    'Medium',
    6,
    '["Brew strong espresso and let cool completely in a shallow dish.","Whisk egg yolks and sugar over simmering water until pale and thickened, then cool.","Fold room-temperature mascarpone and lightly whipped heavy cream into the custard.","Briefly dip ladyfingers into espresso and arrange in a single layer in a dish.","Spread half the mascarpone cream, repeat layers, chill 4 hours, and dust with cocoa powder."]'
  );

INSERT OR IGNORE INTO Ingredients (id, recipe_id, ingredient_name, quantity) VALUES
  (1, 1, 'Paneer', '300g'),
  (2, 1, 'Tomato', '4 ripe'),
  (3, 1, 'Onion', '2 medium'),
  (4, 1, 'Garlic', '4 cloves'),
  (5, 1, 'Ginger', '1 tbsp'),
  (6, 1, 'Heavy Cream', '1/2 cup'),
  (7, 1, 'Garam Masala', '1.5 tsp'),

  (8, 2, 'Rigatoni Pasta', '400g'),
  (9, 2, 'Garlic', '6 cloves'),
  (10, 2, 'Sun-Dried Tomatoes', '3/4 cup'),
  (11, 2, 'Olive Oil', '2 tbsp'),
  (12, 2, 'Heavy Cream', '1/2 cup'),
  (13, 2, 'Spinach', '2 cups'),
  (14, 2, 'Parmesan Cheese', '1/2 cup'),

  (15, 3, 'Chicken Thighs', '450g'),
  (16, 3, 'Soy Sauce', '3 tbsp'),
  (17, 3, 'Garlic', '4 cloves'),
  (18, 3, 'Ginger', '1 tbsp'),
  (19, 3, 'Peanuts', '1/2 cup'),
  (20, 3, 'Scallions', '4 stalks'),
  (21, 3, 'Bell Pepper', '1 medium'),

  (22, 4, 'Salmon Fillet', '2 fillets'),
  (23, 4, 'Miso Paste', '2 tbsp'),
  (24, 4, 'Honey', '1 tbsp'),
  (25, 4, 'Soy Sauce', '1 tbsp'),
  (26, 4, 'Jasmine Rice', '1 cup'),
  (27, 4, 'Bok Choy', '2 heads'),
  (28, 4, 'Ginger', '1 tbsp'),

  (29, 5, 'Carrots', '700g'),
  (30, 5, 'Onion', '1 medium'),
  (31, 5, 'Ginger', '2 tbsp'),
  (32, 5, 'Garlic', '3 cloves'),
  (33, 5, 'Coconut Milk', '1 can'),
  (34, 5, 'Olive Oil', '2 tbsp'),
  (35, 5, 'Lemon', '1/2'),

  (36, 6, 'Eggs', '5 large'),
  (37, 6, 'Tomato', '6 ripe'),
  (38, 6, 'Onion', '1 medium'),
  (39, 6, 'Garlic', '3 cloves'),
  (40, 6, 'Feta Cheese', '1/2 cup'),
  (41, 6, 'Smoked Paprika', '1 tsp'),
  (42, 6, 'Sourdough Bread', '4 slices'),

  (43, 7, 'Sourdough Bread', '2 thick slices'),
  (44, 7, 'Avocado', '1 ripe'),
  (45, 7, 'Burrata Cheese', '1 ball'),
  (46, 7, 'Tomato', '1 cup cherry'),
  (47, 7, 'Olive Oil', '1 tbsp'),
  (48, 7, 'Lemon', '1/2'),

  (49, 8, 'Dark Chocolate', '250g'),
  (50, 8, 'Heavy Cream', '1 cup'),
  (51, 8, 'Pistachios', '3/4 cup'),
  (52, 8, 'Butter', '4 tbsp'),
  (53, 8, 'Honey', '1 tbsp'),

  (54, 9, 'Basmati Rice', '2 cups'),
  (55, 9, 'Onion', '2 large'),
  (56, 9, 'Potato', '2 medium'),
  (57, 9, 'Carrots', '2 medium'),
  (58, 9, 'Garlic', '4 cloves'),
  (59, 9, 'Ginger', '1 tbsp'),
  (60, 9, 'Yogurt', '1/2 cup'),

  (61, 10, 'Mascarpone Cheese', '450g'),
  (62, 10, 'Eggs', '4 yolks'),
  (63, 10, 'Heavy Cream', '1 cup'),
  (64, 10, 'Espresso', '1 cup'),
  (65, 10, 'Ladyfingers', '24 pieces'),
  (66, 10, 'Cocoa Powder', '2 tbsp');

INSERT OR IGNORE INTO Likes (user_id, recipe_id) VALUES
  (1, 2),
  (1, 4),
  (2, 1),
  (2, 6),
  (3, 1),
  (3, 2),
  (3, 8);

INSERT OR IGNORE INTO Favorites (user_id, recipe_id) VALUES
  (1, 2),
  (1, 6),
  (2, 1),
  (3, 4);
