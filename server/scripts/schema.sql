DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'gender_enum') THEN
    CREATE TYPE gender_enum AS ENUM ('Male', 'Female', 'Other');
  END IF;
END $$;

CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender gender_enum NOT NULL
);

CREATE TABLE IF NOT EXISTS feature_clicks (
  id BIGSERIAL PRIMARY KEY,
  user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  feature_name TEXT NOT NULL,
  "timestamp" TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_feature_clicks_user_id ON feature_clicks(user_id);
CREATE INDEX IF NOT EXISTS idx_feature_clicks_timestamp ON feature_clicks("timestamp");
CREATE INDEX IF NOT EXISTS idx_feature_clicks_feature_name ON feature_clicks(feature_name);
CREATE INDEX IF NOT EXISTS idx_feature_clicks_feature_name_timestamp ON feature_clicks(feature_name, "timestamp");
