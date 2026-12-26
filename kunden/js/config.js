/* Supabase-Zugang der Treuekarte.
   URL und "Publishable key" (bzw. "anon public") aus Supabase > Project Settings > API.
   Beide sind öffentlich und dürfen hier stehen. Leer = Treuekarte noch nicht aktiv. */
window.ARAS_SUPABASE_URL = "https://ommburbhzqmapqpgbbgz.supabase.co";
window.ARAS_SUPABASE_KEY = "sb_publishable_RwFBvT73XAUaGBocLBkYMA_vciW3jb_";
/* Lieferdienst auf der ganzen Website abgeschaltet (Ibrahim, 26.12.2026).
   true = keine Links, /bestellen und /sammel geschlossen, egal was im Chef-Bereich eingestellt ist.
   false = es gilt wieder der Schalter im Chef-Bereich. Dann auch noindex in /bestellen und /sammel
   entfernen und beide Seiten wieder in die sitemap.xml eintragen. */
window.ARAS_LIEFERUNG_AUS = true;
