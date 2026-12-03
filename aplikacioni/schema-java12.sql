-- Ekzekutoje ne Neon pas schema-java11.sql.
-- Pranimi serializohet sipas udhetimit; statusi, vendi dhe njoftimi ruhen atomikisht.
CREATE OR REPLACE FUNCTION prano_kerkesen(p_kerkesa_id BIGINT, p_shofer_id TEXT)
RETURNS TABLE (rezultati TEXT, udhetim_id TEXT, vende INTEGER)
LANGUAGE plpgsql AS $$
DECLARE
  v_udhetim_id TEXT;
  v_udhetar_id TEXT;
  v_statusi TEXT;
  v_vende INTEGER;
BEGIN
  -- Bllokohet fillimisht udhetimi. Keshtu dy kerkesa te ndryshme per
  -- udhetimin e njejte nuk mund ta konsumojne te dyja vendin e fundit.
  SELECT u.id INTO v_udhetim_id
  FROM udhetimet u
  JOIN udhetimet_kerkesat k ON k.udhetim_id = u.id
  WHERE k.id = p_kerkesa_id AND u.shofer_id = p_shofer_id
  FOR UPDATE OF u;

  IF NOT FOUND THEN
    RETURN QUERY SELECT 'ndaluar'::TEXT, NULL::TEXT, NULL::INTEGER;
    RETURN;
  END IF;

  SELECT k.udhetar_id, k.statusi
  INTO v_udhetar_id, v_statusi
  FROM udhetimet_kerkesat k
  WHERE k.id = p_kerkesa_id AND k.udhetim_id = v_udhetim_id
  FOR UPDATE;

  SELECT u.vende INTO v_vende FROM udhetimet u WHERE u.id = v_udhetim_id;

  IF v_statusi = 'pranuar' THEN
    INSERT INTO njoftimet (kerkesa_id, udhetar_id, pergjigjja)
    VALUES (p_kerkesa_id, v_udhetar_id, 'pranuar')
    ON CONFLICT (kerkesa_id, pergjigjja) DO NOTHING;
    RETURN QUERY SELECT 'tashme_pranuar'::TEXT, v_udhetim_id, v_vende;
    RETURN;
  END IF;

  IF v_statusi <> 'ne_pritje' THEN
    RETURN QUERY SELECT v_statusi, v_udhetim_id, v_vende;
    RETURN;
  END IF;

  UPDATE udhetimet
  SET vende = vende - 1
  WHERE id = v_udhetim_id AND vende > 0
  RETURNING udhetimet.vende INTO v_vende;

  IF NOT FOUND THEN
    RETURN QUERY SELECT 'pa_vende'::TEXT, v_udhetim_id, 0::INTEGER;
    RETURN;
  END IF;

  UPDATE udhetimet_kerkesat
  SET statusi = 'pranuar', pranuar_me = NOW()
  WHERE id = p_kerkesa_id AND statusi = 'ne_pritje';

  INSERT INTO njoftimet (kerkesa_id, udhetar_id, pergjigjja)
  VALUES (p_kerkesa_id, v_udhetar_id, 'pranuar')
  ON CONFLICT (kerkesa_id, pergjigjja) DO NOTHING;

  RETURN QUERY SELECT 'pranuar'::TEXT, v_udhetim_id, v_vende;
END;
$$;
