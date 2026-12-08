PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS Users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password TEXT NOT NULL,
  profile_image TEXT NOT NULL DEFAULT '',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS Recipes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  cuisine TEXT NOT NULL,
  category TEXT NOT NULL,
  cooking_time INTEGER NOT NULL CHECK (cooking_time >= 0),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  servings INTEGER NOT NULL DEFAULT 2 CHECK (servings >= 1),
  instructions TEXT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Ingredients (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id INTEGER NOT NULL,
  ingredient_name TEXT NOT NULL,
  quantity TEXT NOT NULL DEFAULT '',
  FOREIGN KEY (recipe_id) REFERENCES Recipes(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Favorites (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  recipe_id INTEGER NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipe_id) REFERENCES Recipes(id) ON DELETE CASCADE,
  UNIQUE (user_id, recipe_id)
);

CREATE TABLE IF NOT EXISTS Likes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  recipe_id INTEGER NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES Users(id) ON DELETE CASCADE,
  FOREIGN KEY (recipe_id) REFERENCES Recipes(id) ON DELETE CASCADE,
  UNIQUE (user_id, recipe_id)
);

CREATE TRIGGER IF NOT EXISTS trg_recipes_updated_at
AFTER UPDATE ON Recipes
FOR EACH ROW
WHEN NEW.updated_at = OLD.updated_at OR NEW.updated_at IS NULL
BEGIN
  UPDATE Recipes SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

CREATE INDEX IF NOT EXISTS idx_users_email ON Users(email);
CREATE INDEX IF NOT EXISTS idx_recipes_user_id ON Recipes(user_id);
CREATE INDEX IF NOT EXISTS idx_recipes_title ON Recipes(title);
CREATE INDEX IF NOT EXISTS idx_recipes_cuisine ON Recipes(cuisine);
CREATE INDEX IF NOT EXISTS idx_recipes_category ON Recipes(category);
CREATE INDEX IF NOT EXISTS idx_recipes_difficulty ON Recipes(difficulty);
CREATE INDEX IF NOT EXISTS idx_recipes_cooking_time ON Recipes(cooking_time);
CREATE INDEX IF NOT EXISTS idx_recipes_created_at ON Recipes(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_recipes_filters ON Recipes(cuisine, category, difficulty, cooking_time);
CREATE INDEX IF NOT EXISTS idx_ingredients_recipe_id ON Ingredients(recipe_id);
CREATE INDEX IF NOT EXISTS idx_ingredients_name ON Ingredients(ingredient_name);
CREATE INDEX IF NOT EXISTS idx_favorites_user_recipe ON Favorites(user_id, recipe_id);
CREATE INDEX IF NOT EXISTS idx_favorites_recipe_id ON Favorites(recipe_id);
CREATE INDEX IF NOT EXISTS idx_likes_user_recipe ON Likes(user_id, recipe_id);
CREATE INDEX IF NOT EXISTS idx_likes_recipe_id ON Likes(recipe_id);
