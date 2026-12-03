-- Ekzekutoje ne Neon pas schema-java12.sql.
ALTER TABLE udhetimet ADD COLUMN IF NOT EXISTS data DATE NOT NULL DEFAULT CURRENT_DATE;

CREATE TABLE IF NOT EXISTS njoftime_shoferi (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kerkesa_id BIGINT NOT NULL UNIQUE REFERENCES udhetimet_kerkesat(id) ON DELETE CASCADE,
  shofer_id TEXT NOT NULL REFERENCES profilet(github_id) ON DELETE CASCADE,
  krijuar_me TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  lexuar_me TIMESTAMPTZ
);
CREATE INDEX IF NOT EXISTS njoftime_shoferi_inbox
  ON njoftime_shoferi (shofer_id, krijuar_me DESC);

-- Krijimi i kerkeses dhe sinjalizimi i shoferit jane nje operacion atomik.
CREATE OR REPLACE FUNCTION krijo_kerkesen(p_udhetim_id TEXT, p_udhetar_id TEXT)
RETURNS TABLE (rezultati TEXT, kerkesa_id TEXT, statusi TEXT)
LANGUAGE plpgsql AS $$
DECLARE
  v_kerkesa_id BIGINT;
  v_statusi TEXT;
  v_shofer_id TEXT;
BEGIN
  INSERT INTO udhetimet_kerkesat (udhetim_id, udhetar_id)
  SELECT u.id, p_udhetar_id
  FROM udhetimet u
  WHERE u.id = p_udhetim_id
    AND u.vende > 0
    AND u.shofer_id IS NOT NULL
    AND u.shofer_id <> p_udhetar_id
  ON CONFLICT (udhetim_id, udhetar_id) DO NOTHING
  RETURNING id, udhetimet_kerkesat.statusi INTO v_kerkesa_id, v_statusi;

  IF FOUND THEN
    SELECT u.shofer_id INTO v_shofer_id FROM udhetimet u WHERE u.id = p_udhetim_id;
    INSERT INTO njoftime_shoferi (kerkesa_id, shofer_id)
    VALUES (v_kerkesa_id, v_shofer_id)
    ON CONFLICT (kerkesa_id) DO NOTHING;
    RETURN QUERY SELECT 'krijuar'::TEXT, v_kerkesa_id::TEXT, v_statusi;
    RETURN;
  END IF;

  SELECT k.id, k.statusi INTO v_kerkesa_id, v_statusi
  FROM udhetimet_kerkesat k
  WHERE k.udhetim_id = p_udhetim_id AND k.udhetar_id = p_udhetar_id;
  IF FOUND THEN
    RETURN QUERY SELECT 'ekziston'::TEXT, v_kerkesa_id::TEXT, v_statusi;
    RETURN;
  END IF;
  RETURN QUERY SELECT 'pa_vende'::TEXT, NULL::TEXT, NULL::TEXT;
END;
$$;
