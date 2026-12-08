export const name = '002_add_recipe_updated_at_and_indexes';

export function up(db) {
  const columns = db.prepare('PRAGMA table_info(Recipes)').all();
  const hasUpdatedAt = columns.some((col) => col.name === 'updated_at');

  if (!hasUpdatedAt) {
    db.exec('ALTER TABLE Recipes ADD COLUMN updated_at DATETIME;');
    db.exec('UPDATE Recipes SET updated_at = created_at WHERE updated_at IS NULL;');
  }

  db.exec(`
    CREATE TRIGGER IF NOT EXISTS trg_recipes_updated_at
    AFTER UPDATE ON Recipes
    FOR EACH ROW
    WHEN NEW.updated_at = OLD.updated_at OR NEW.updated_at IS NULL
    BEGIN
      UPDATE Recipes SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END;

    CREATE INDEX IF NOT EXISTS idx_recipes_title ON Recipes(title);
    CREATE INDEX IF NOT EXISTS idx_recipes_created_at ON Recipes(created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_recipes_filters ON Recipes(cuisine, category, difficulty, cooking_time);
    CREATE INDEX IF NOT EXISTS idx_favorites_recipe_id ON Favorites(recipe_id);
    CREATE INDEX IF NOT EXISTS idx_likes_recipe_id ON Likes(recipe_id);
  `);
}

